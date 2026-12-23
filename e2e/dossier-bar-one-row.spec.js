/**
 * THE DARK BAR SIMPLIFIED AND SHORTENED (FIXES 6, (BB); the owner's words of 2026-12-19, "keep the black on the phone and desktop
 * just simplify it shorten it", "Remove the raw in the black.", "In the black have a \"last updated\"").
 *
 * A signed-in free maker's saved town, at 1,440, 1,024 and 390: the bar is one row, its box AT MOST 56 px tall at 1,440 and 1,024,
 * and at 390 wherever "Last updated" does not fold (where it folds, the row above it holds the 56 and the date stands whole on one
 * line under it, at the row's left); the seal is drawn at 28 px or more; the bar prints no kind, no population, no route and no
 * "Raw"; "Last updated" and the save's day stand at its right end on the maker's own page, never cut, never on two lines; the
 * phase's chip reads 14 px at 1,440 and 1,024 and 12 px or more on a phone. A draft on Create prints no "Last updated". Positive
 * controls: the bar holds the town's name and the chip "Saved".
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-one-row', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const MAX = 56;

async function forged(page) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
}

async function savedPage(page) {
  await forged(page);
  // A DRAFT ON CREATE prints no "Last updated" (its bar is the wizard's toolbar)
  await expect(page.getByText(/Last updated/)).toHaveCount(0);
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const town = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}));
  expect(town.id, 'positive control: the town was saved').toBeTruthy();
  // A CALM TOWN, whichever the forge dealt: a threat or a crisis prints its own word before the chip, and on a phone two such words
  // fold under the name by the bar's own rule; the one row read here is the name, the seal, the chip and the day
  await page.evaluate(() => {
    const saves = JSON.parse(localStorage.getItem('dnd_settlement_saves'));
    saves[0].settlement.stress = null;
    saves[0].settlement.config = { ...saves[0].settlement.config, monsterThreat: 'heartland' };
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(saves));
  });
  await page.goto(`/settlements/${encodeURIComponent(String(town.id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
  return town;
}

for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }]) {
  test(`at ${viewport.width} the saved bar is one row, at most ${MAX} px, with "Last updated" at its end`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    const town = await savedPage(page);
    const bar = page.locator('.lk-db');
    await expect(bar, 'positive control: the bar holds the town\'s name').toContainText(town.name);
    const chip = bar.locator('.lk-db__facts span:not([title])', { hasText: /^Saved$/ }); // RE-AIMED (WORDS 2, group A row 11): the draft chip's hover note is cut
    await expect(chip, 'positive control: the phase\'s chip').toHaveText('Saved');

    const m = await page.evaluate(() => {
      const db = document.querySelector('.lk-db');
      const box = (e) => e && e.getBoundingClientRect();
      const end = db.querySelector('.lk-db__updated');
      const name = box(db.querySelector('.lk-db__name'));
      const seal = box(db.querySelector('.lk-db__seal'));
      const chipEl = [...db.querySelectorAll('.lk-db__facts span')].find((x) => x.children.length === 0 && x.textContent.trim() === 'Saved'); // RE-AIMED (6597eeb003): the chip's hover note is cut
      const e = box(end);
      const lh = end ? parseFloat(getComputedStyle(end).lineHeight) || parseFloat(getComputedStyle(end).fontSize) * 1.6 : 0;
      const leaves = [...db.querySelectorAll('*')].filter((x) => x.children.length === 0).map((x) => x.textContent.trim());
      const cs = getComputedStyle(db);
      return { bar: box(db).height, barTop: box(db).top, padB: parseFloat(cs.paddingBottom), padR: parseFloat(cs.paddingRight), idBottom: box(db.querySelector('.lk-db__id')).bottom, name, seal, end: e && { top: e.top, left: e.left, height: e.height, right: e.right },
        endText: end && end.textContent, lh, endCut: end ? end.scrollWidth > Math.ceil(e.width) : false, chipPx: parseFloat(getComputedStyle(chipEl).fontSize),
        leaves, dbRight: box(db).right, text: db.textContent };
    });
    // THE WORDS: no kind, no population, no route, no "Raw"
    expect(m.text).not.toMatch(/population|\bRaw\b/);
    expect(m.leaves.filter((w) => /^(Thorpe|Hamlet|Village|Town|City|Metropolis)\b/.test(w)), 'no kind in the bar').toEqual([]);
    expect(m.leaves.filter((w) => /route$/i.test(w)), 'no route in the bar').toEqual([]);
    // THE SEAL: 28 px or more
    expect(m.seal.height).toBeGreaterThanOrEqual(28);
    // LAST UPDATED: once, the save's day, whole on one line, never cut
    expect(m.endText).toMatch(/^Last updated \d{1,2} [A-Z][a-z]{2,3} \d{4}$/); // RE-AIMED: the day in the British form (old: "Dec 1, 2026")
    expect(m.endText).not.toContain('Invalid');
    expect(m.end.height, 'one line').toBeLessThan(m.lh * 1.5);
    expect(m.endCut, 'never cut').toBe(false);
    const folded = m.end.top >= m.name.bottom - 1;
    if (viewport.width > 640) expect(folded, 'at a desk and a tablet the day stands on the row').toBe(false);
    if (folded) {
      // folded whole under the row, at the row's left; the row above it holds the height
      expect(Math.abs(m.end.left - m.name.left), 'at the row\'s left').toBeLessThanOrEqual(1);
      expect(m.idBottom - m.barTop + m.padB, 'the row above the fold').toBeLessThanOrEqual(MAX);
    } else {
      expect(m.bar, `the bar's box at most ${MAX} px`).toBeLessThanOrEqual(MAX);
      expect(Math.abs(m.dbRight - m.padR - m.end.right), 'at the row\'s right end').toBeLessThanOrEqual(1);
    }
    // THE CHIP'S SIZE: 14 px at a desk and a tablet; 12 or more on a phone
    if (viewport.width > 640) expect(m.chipPx).toBe(14);
    else expect(m.chipPx).toBeGreaterThanOrEqual(12);
  });
}
