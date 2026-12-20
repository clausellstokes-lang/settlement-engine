/**
 * THE OVERVIEW'S SHEET HEAD: "GOVERNED BY" ON A ROW OF ITS OWN, AND NO LINE BEGINS WITH THE SEPARATING DOT (FIXES 6, (GB) and (T7) (a);
 * the owner's words of 2026-12-19, "Governed by should be in its own row" and "Do fix 7").
 *
 * A signed-in free maker's saved town, its Overview. At 1,440, 1,024, 390 and 320: the culture's sentence and the "Governed by" line
 * stand on two rows, the second under the first. At 390 and 320 (where the lines fold): in the line of particulars (the kind, the
 * population, the road, the age, the terrain) and in the "Governed by" row, no line begins with the separating dot: where a fact or
 * a word begins a line, the dot before it stands at the end of the line above. Positive controls: the line of particulars folds at
 * 320 (a fact begins a line there), and the dots are found and read.
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-head-folds', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function savedPage(page) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  const town = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}));
  expect(town.id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(town.id))}`);
  await expect(page.locator('.lk-head__formula')).toBeVisible({ timeout: 15_000 });
  return town;
}

/**
 * Where each line of the particulars and of the "Governed by" row begins. A particular after the first draws its dot before its
 * words (its ::before): where its words begin a line, the dot ended the line above only if the part's box has a fragment there
 * that holds it; else the dot began the line. The governing row's dot is a run of its own: it begins a line where its box's left is the
 * row's left edge.
 */
const read = (page) => page.evaluate(() => {
  const parts = [...document.querySelectorAll('.lk-head__formula .lk-head__part')];
  const lineTop = (el) => el.getClientRects()[el.getClientRects().length - 1].top;
  const formula = parts.slice(1).map((p, i) => {
    const prev = parts[i];
    const rects = p.getClientRects();
    const begins = lineTop(p) > lineTop(prev) + 2; // its words stand on a line below the fact before it
    // the dot ended the line above where the box's first fragment there holds it (a no-break space and the dot, some 8 px); a
    // fragment of a space alone that hangs at a line's end holds nothing (0 px), and the dot then begins the line below
    const endedAbove = rects.length > 1 && rects[0].width > 3;
    return { words: p.textContent, begins, dotFirst: begins && !endedAbove };
  });
  const scope = document.querySelector('[data-testid="overview-identity-line"]');
  const gov = document.querySelector('[data-testid="overview-identity-governs"]');
  const left = gov ? gov.getBoundingClientRect().left : 0;
  const dots = gov ? [...gov.querySelectorAll('.lk-overview-dot')].map((d) => {
    const r = d.getClientRects(); const last = r[r.length - 1];
    // the dot's own glyph: the last character of its run
    const range = document.createRange(); range.setStart(d.firstChild, d.firstChild.length - 1); range.setEnd(d.firstChild, d.firstChild.length);
    const g = range.getBoundingClientRect();
    return { glyphLeft: g.left - left, lines: r.length, top: last.top };
  }) : [];
  return { formula, dots, scope: scope && scope.getBoundingClientRect().toJSON(), gov: gov && gov.getBoundingClientRect().toJSON(),
    govText: gov && gov.textContent };
});

for (const viewport of [{ width: 1440, height: 900 }, { width: 1024, height: 768 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
  test(`at ${viewport.width}: "Governed by" on its own row; no line of the head begins with the separating dot`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize(viewport);
    await savedPage(page);
    const m = await read(page);
    // (GB): two rows, the governing one under the culture's
    expect(m.govText, 'positive control: the governing row').toMatch(/^Governed by:/);
    if (m.scope) expect(m.gov.top, 'the "Governed by" row under the culture\'s row').toBeGreaterThanOrEqual(m.scope.bottom - 1);
    // (T7) (a): no line of particulars begins with its dot
    expect(m.formula.length, 'positive control: the particulars are read').toBeGreaterThan(1);
    expect(m.formula.filter((f) => f.dotFirst).map((f) => f.words), 'a line of particulars that begins with the dot').toEqual([]);
    if (viewport.width === 320) expect(m.formula.some((f) => f.begins), 'positive control: the particulars fold at 320').toBe(true);
    // the governing row: its dot never stands at the row's left edge
    expect(m.dots.length, 'positive control: the governing row\'s dot is read').toBeGreaterThan(0);
    for (const d of m.dots) expect(d.glyphLeft, 'the dot never begins a line of the governing row').toBeGreaterThan(4);
  });
}
