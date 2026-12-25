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
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-head-folds', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

async function savedPage(page) {
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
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

/**
 * (T7b) (the twenty-fourth chair's order of 01:36 UTC on 2026-12-20, by the owner's word "Do fix 7"): the same two faults wherever the
 * page prints them. World / People: in each person's parts line (`.lk-people-parts`, "Name, role · house · standing") no line
 * begins with a separating dot, its own (the line's opening `::before`) or the parts' (each read glyph by glyph, against the glyph
 * before it). World / History: the town's character in curly marks. At 390 and 320. Positive controls: the people's lines are read,
 * and at 320 a parts line folds.
 */
const peopleRead = (page) => page.evaluate(() => {
  const out = { lines: 0, folds: 0, dotFirst: [] };
  for (const parts of document.querySelectorAll('.lk-people-parts')) {
    if (!parts.offsetParent) continue;
    out.lines++;
    const rects = parts.getClientRects();
    if (rects.length > 1) out.folds++;
    const lead = parts.closest('.lk-people-line');
    // the opening dot: where the parts begin a line of their own, it ended the line above only if their first fragment there holds it
    const before = lead && [...lead.childNodes].filter((n) => n !== parts && (n.nodeType === 3 || n.nodeType === 1) && parts.compareDocumentPosition(n) & 2).pop();
    const prevTop = before ? (() => { const r = (before.nodeType === 1 ? before.getClientRects() : (() => { const g = document.createRange(); g.selectNodeContents(before); return g.getClientRects(); })()); return r.length ? r[r.length - 1].top : null; })() : null;
    // a first fragment of a space alone (some 0 px, hanging at the line's end) leaves the dot to begin the line below; else the
    // dot begins a line where the parts' first fragment stands below the words before them
    const first = rects[0];
    if (first && ((rects.length > 1 && first.width <= 3) || (prevTop != null && first.top > prevTop + 2))) out.dotFirst.push(`opening: ${parts.textContent.slice(0, 40)}`);
    // the parts' own dots, glyph by glyph
    const w = document.createTreeWalker(parts, NodeFilter.SHOW_TEXT);
    let last = null;
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      for (let i = 0; i < n.length; i++) {
        if (/\s/.test(n.nodeValue[i])) continue;
        const g = document.createRange(); g.setStart(n, i); g.setEnd(n, i + 1); const b = g.getBoundingClientRect();
        if (!b.width) continue;
        if (n.nodeValue[i] === '\u00B7' && last && b.top > last.top + 2) out.dotFirst.push(`inner: ${parts.textContent.slice(0, 40)}`);
        last = b;
      }
    }
  }
  return out;
});

for (const viewport of [{ width: 390, height: 844 }, { width: 320, height: 700 }]) {
  test(`at ${viewport.width}: World / People, no parts line begins with the dot; World / History, the character in curly marks`, async ({ page }) => {
    test.setTimeout(150_000);
    await page.setViewportSize(viewport);
    await savedPage(page);
    await page.locator('.lk-tabs__groups > .lk-tabs__group', { hasText: /^World$/i }).click();
    await page.locator('.lk-tabs__subs > .lk-tabs__sub', { hasText: /^(NPCs|People)$/ }).first().click();
    await expect(page.locator('.lk-people-parts').first()).toBeVisible({ timeout: 15_000 });
    const m = await peopleRead(page);
    expect(m.lines, 'positive control: the people\'s parts lines are read').toBeGreaterThan(2);
    if (viewport.width === 320) expect(m.folds, 'positive control: a parts line folds at 320').toBeGreaterThan(0);
    expect(m.dotFirst, 'a parts line that begins with the dot').toEqual([]);
    await page.locator('.lk-tabs__subs > .lk-tabs__sub', { hasText: /^History$/ }).first().click();
    const ch = page.locator('.lk-history-character');
    await expect(ch, 'positive control: the character\'s line').toBeVisible({ timeout: 15_000 });
    const words = (await ch.textContent()) || '';
    expect(words.startsWith('\u201C') && words.endsWith('\u201D'), `curly marks: ${words.slice(0, 30)}`).toBe(true);
    expect(words).not.toContain('"');
  });
}
