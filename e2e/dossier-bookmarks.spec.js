/**
 * THE BOOKMARKS OF THE DOSSIER, IN A REAL BROWSER, STEP 1: THE FUNCTION (FIRST SCREEN 2, the twentieth chair, 2026-12-14; the
 * owner's words ruled in T-26 point 2). On the maker's saved page at windows 1,366 by 768 and 1,920 by 1,080: (a) NO PART OF THE
 * BOOKMARKS MEETS THE PAGE'S COLUMN, open or hidden, and none stands over a letter of it; (b) UNDER THE PANEL NOTHING IN THE MARGIN
 * PAINTS PAPER: the margin there is the same, pixel for pixel, with the dossier's card not drawn at all; (c) at the page's
 * top the panel stands at the column's top, and scrolled it stands 48 px under the site's header at two depths; (f) HIDDEN, THE COLUMN
 * TAKES THE ROOM. And (g) a signed-out visitor's draft, which has nothing to show, keeps no margin; (h) below the frame's floor,
 * the row and no panel. Its jsdom half is tests/ui/dossierBookmarks.test.jsx. The real app through the repository's own browser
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
const WINDOWS = [[1366, 768], [1920, 1080]];

/** The boxes, and every letter, control or rule of the column that a drawn part of the bookmarks stands over. RE-AIMED BY FIRST
 * SCREEN 5: with `rebuilt`, the letters read are the rebuilt page's (`.lk-page`), as the box case reads them for the hidden ribbon
 * (e2e/dossier-bookmarks-box.spec.js): the ribbon's near end stands 24 px inside the sheet by the owner's word (T-36 point 1 (b)) and
 * clears a rebuilt tab's text column (the rule of thirty-six, T-40 point 4 (c)); this lane's tree holds only old tabs, so there the
 * read does not speak, and it speaks on every tree that holds a rebuilt tab. */
function measure(rebuilt = false) {
  const box = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return { left: b.left, top: b.top, right: b.right, bottom: b.bottom, width: b.width, height: b.height }; };
  const column = rebuilt ? (document.querySelector('.lk-sl-column .lk-page') || document.createElement('div')) : document.querySelector('.lk-sl-column');
  const drawn = [...document.querySelectorAll('.lk-dr > details > summary, .lk-dr__body')]
    .filter((el) => getComputedStyle(el).display !== 'none' && el.getBoundingClientRect().width > 0).map((el) => el.getBoundingClientRect());
  const meets = (q) => drawn.some((R) => Math.min(R.right, q.right) - Math.max(R.left, q.left) > 0 && Math.min(R.bottom, q.bottom) - Math.max(R.top, q.top) > 0);
  const under = [];
  const walk = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
  for (let n = walk.nextNode(); n; n = walk.nextNode()) {
    if (!n.textContent.trim()) continue;
    // a word not seen at rest (a hint drawn at no strength until hovered) is not a word under the bookmarks
    let seen = true;
    for (let e = n.parentElement; e && e !== column; e = e.parentElement) { const cs = getComputedStyle(e); if (cs.opacity === '0' || cs.visibility === 'hidden') { seen = false; break; } }
    if (!seen) continue;
    const range = document.createRange();
    range.selectNodeContents(n);
    if ([...range.getClientRects()].some(meets)) under.push(n.textContent.trim().slice(0, 24));
  }
  for (const el of column.querySelectorAll('a, button, input, select, summary, [tabindex]')) if (meets(el.getBoundingClientRect())) under.push(`<${el.tagName.toLowerCase()}>`);
  for (const el of column.querySelectorAll('*')) {
    const cs = getComputedStyle(el);
    if (parseFloat(cs.borderLeftWidth) > 0 && cs.borderLeftStyle !== 'none') {
      const b = el.getBoundingClientRect();
      if (meets({ left: b.left, right: b.left + parseFloat(cs.borderLeftWidth), top: b.top, bottom: b.bottom })) under.push('a rule');
    }
  }
  return { frame: box(document.querySelector('.lk-dr-frame')), column: box(document.querySelector('.lk-sl-column')), rail: box(document.querySelector('aside.lk-dr')),
    card: box(document.querySelector('.lk-dossier-card')), dock: parseFloat(getComputedStyle(document.querySelector('.lk-dr-pin')).top), under };
}

async function makerPage(page) {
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
  await expect(page.locator('aside.lk-dr')).toHaveCount(1);
}
const scrollTo = async (page, y) => { await page.evaluate((to) => window.scrollTo(0, to), y); await page.waitForTimeout(300); };

test.describe('THE BOOKMARKS OF THE DOSSIER: beside the words, just that column shortened, frozen', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  test('the maker\'s saved page, open and hidden, at two windows', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await makerPage(page);
    const faults = [];
    for (const [width, height] of WINDOWS) {
      const at = `${width}`;
      await page.setViewportSize({ width, height });
      await scrollTo(page, 0);
      await expect(page.locator('.lk-dr > details')).toHaveJSProperty('open', true);
      // (a) beside the words: the rail ends where the column begins; nothing of the column under it
      let m = await page.evaluate(measure);
      if (m.rail.right > m.column.left + 0.5) faults.push(`${at} open: the rail's right ${m.rail.right} past the column's left ${m.column.left}`);
      if (m.under.length) faults.push(`${at} open: under the bookmarks: ${m.under.join('; ')}`);
      // (c) at the page's top the panel stands at the dark bar's foot (the owner's words of 2026-12-15, X-2 point 3 (b); DRAFT ACTIONS 6,
      // S2: replaced from the column's first line)
      // RE-AIMED BY CURES REDS 1 (DOSSIER GROUND 9, unit C3 (iii), the twenty-first chair's ruling C3, as e2e/bookmarks-one-spot.spec.js
      // reads it): the box's first rule stands on the search line's rule within 1 px at rest; it replaced the dark bar's foot.
      const rules = await page.evaluate(() => {
        const sum = document.querySelector('aside.lk-dr > details > summary');
        const i = document.querySelector('[role="search"] input');
        const mid = (el) => el.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(el).borderBottomWidth) || 0) / 2;
        return { box: mid(sum), search: i ? mid(i) : null };
      });
      if (rules.search === null) faults.push(`${at} top: no search line`);
      else if (Math.abs(rules.box - rules.search) > 1) faults.push(`${at} top: the box's first rule ${rules.box.toFixed(1)}, the search line's ${rules.search.toFixed(1)}`);
      // (c) scrolled to two depths of the dossier past where the panel meets its place, it stands there. RE-AIMED (the owner's words of about 01:17 UTC on
      // 2026-12-25: "it should travel up to the top with the initial scroll down but not all the way to where it is flush with the arrow ... and there it will
      // find its place to stay"): was its spot at rest. The rule at every depth: e2e/bookmarks-one-spot.spec.js
      const stay = await page.evaluate(() => (document.querySelector('header').getBoundingClientRect().bottom || 0) + 3 * parseFloat(getComputedStyle(document.documentElement).fontSize));
      const meet = m.column.top - m.dock;
      const last = Math.min(m.column.top + m.column.height - m.rail.height - m.dock, await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight));
      if (width === 1366 && last - meet < 200) faults.push(`${at}: the page does not scroll far enough to read the pin (${meet} to ${last})`);
      for (const depth of last - meet >= 200 ? [0.25, 0.75] : []) {
        await scrollTo(page, Math.round(meet + (last - meet) * depth));
        const d = await page.evaluate(measure);
        if (Math.abs(d.rail.top - stay) > 1) faults.push(`${at} at ${depth}: the panel's top ${d.rail.top}, its place ${stay}`);
        if (d.under.length) faults.push(`${at} at ${depth}: under the bookmarks: ${d.under.join('; ')}`);
      }
      // (b) under the panel nothing paints paper: RE-AIMED BY FIRST SCREEN 5 to the box form (T-34 point 2 (b): "as short as what it
      // holds"): below the box's foot and its dissolving edge, beside the sheet, the window is the same pixels as with the box not
      // drawn at all. RE-AIMED BY DRAFT ACTIONS 5 (T-51 point 1 (g) (viii)): the box keeps its spot and no longer rides up to the
      // header's foot, so at 1,366 by 768 no room stays under it; it is read at the same width, the window made 1,000 tall for it.
      await page.setViewportSize({ width, height: Math.max(height, 1000) });
      await page.waitForTimeout(300);
      m = await page.evaluate(measure);
      const top = Math.ceil(m.rail.bottom) + 48;
      const bottom = Math.floor(Math.min(m.card.bottom, Math.max(height, 1000) - 140)) - 4;
      const x0 = Math.max(0, Math.floor(m.rail.left) - 40);
      const wide = Math.floor(m.card.left) - 2 - x0;
      if (bottom - top < 40 || wide < 40) faults.push(`${at}: no room under the box to read (${wide} wide, ${top} to ${bottom})`);
      else {
        const clip = { x: x0, y: top, width: wide, height: bottom - top };
        const drawn = await page.screenshot({ clip, animations: 'disabled' });
        await page.addStyleTag({ content: 'aside.lk-dr { visibility: hidden !important; }' });
        const bare = await page.screenshot({ clip, animations: 'disabled' });
        await page.evaluate(() => document.querySelectorAll('style').forEach((s) => { if (s.textContent.includes('visibility: hidden !important')) s.remove(); }));
        if (!drawn.equals(bare)) faults.push(`${at}: under the box the window is painted (${clip.width} by ${clip.height} at ${clip.x}, ${clip.y})`);
      }
      await page.setViewportSize({ width, height });
      // (f) hidden: the column takes the room; the ribbon over no letter, control or rule
      await scrollTo(page, 0);
      await page.locator('.lk-dr > details > summary').click();
      await expect(page.locator('.lk-dr > details')).toHaveJSProperty('open', false);
      m = await page.evaluate(measure, true);
      if (Math.abs(m.column.left - m.frame.left) > 1 || Math.abs(m.column.width - m.frame.width) > 1) faults.push(`${at} hidden: the column ${m.column.left}+${m.column.width} in the frame ${m.frame.left}+${m.frame.width}`);
      if (m.under.length) faults.push(`${at} hidden: under the ribbon: ${m.under.join('; ')}`);
      await page.locator('.lk-dr > details > summary').click();
      await expect(page.locator('.lk-dr > details')).toHaveJSProperty('open', true);
    }
    // (h) below the frame's floor: the row, and no panel
    await page.setViewportSize({ width: 900, height: 800 });
    await page.waitForTimeout(300);
    const floor = await page.evaluate(() => ({ rail: getComputedStyle(document.querySelector('aside.lk-dr')).display, row: getComputedStyle(document.querySelector('.lk-sl-jump')).display,
      margin: document.querySelector('.lk-dr-frame').classList.contains('lk-dr-frame--box') })); // RE-AIMED: the box does not stand
    expect(floor).toEqual({ rail: 'none', row: 'flex', margin: false });
    expect(faults).toEqual([]);
  });

  test('THE RIGHT SIDE, chosen in "Preferences" (line (j)): mirrored, beside the column, clear of the scroll buttons', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await makerPage(page);
    const town = page.url();
    await page.goto('/account?section=preferences');
    await page.getByRole('button', { name: 'Right side', exact: true }).click();
    await page.goto(town);
    await expect(page.locator('.lk-dr-frame--right')).toHaveCount(1);
    const faults = [];
    /** The panel's box against every pinned part at the window's right that is not the site's header or the page's foot. */
    const corner = () => page.evaluate(() => {
      const panel = document.querySelector('aside.lk-dr').getBoundingClientRect();
      const hits = [];
      for (const el of document.querySelectorAll('body *')) {
        const cs = getComputedStyle(el);
        if (cs.position !== 'fixed' || cs.display === 'none' || cs.visibility === 'hidden') continue;
        const b = el.getBoundingClientRect();
        if (b.width === 0 || b.height === 0 || b.width > window.innerWidth / 2 || b.left < window.innerWidth / 2) continue;
        if (Math.min(b.right, panel.right) - Math.max(b.left, panel.left) > 0 && Math.min(b.bottom, panel.bottom) - Math.max(b.top, panel.top) > 0) hits.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 30)}`);
      }
      return hits;
    });
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      for (const y of [0, 900]) {
        await scrollTo(page, y);
        const m = await page.evaluate(measure);
        if (m.rail.left < m.column.right - 0.5) faults.push(`${width} at ${y}: the rail's left ${m.rail.left} before the column's right ${m.column.right}`);
        if (m.under.length) faults.push(`${width} at ${y}: under the bookmarks: ${m.under.join('; ')}`);
        const hits = await corner();
        if (hits.length) faults.push(`${width} at ${y}: the panel meets ${hits.join(', ')}`);
      }
      await scrollTo(page, 0); // RE-AIMED BY FIRST SCREEN 5: "Hide" pressed where the box stands, at the page's head
      await page.locator('.lk-dr > details > summary').click();
      const h = await page.evaluate(measure, true);
      if (Math.abs(h.column.left - h.frame.left) > 1 || Math.abs(h.column.width - h.frame.width) > 1) faults.push(`${width} hidden: the column ${h.column.left}+${h.column.width} in the frame ${h.frame.left}+${h.frame.width}`);
      if (h.under.length) faults.push(`${width} hidden: under the ribbon: ${h.under.join('; ')}`);
      await page.locator('.lk-dr > details > summary').click();
    }
    expect(faults).toEqual([]);
  });

  // A MADE DRAFT'S BOX HOLDS ITS ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): the visitor's draft is no longer a page with nothing to
  // show; the box stands for its actions (old: `expect(m.pin).toBe(false)`, for the chair's signing).
  test('a signed-out visitor\'s draft: the box stands for its actions; the column the frame\'s whole width', async ({ page }) => {
    await page.goto('/create');
    // RE-AIMED (CURES BROWSER 3), as e2e/draft-actions-box.spec.js was: signed out the forge is the one gold button "Forge a
    // settlement" (CURES LOOK 3, unit (27)); a member's forge reads "Forge a town"
    await page.getByRole('button', { name: 'Forge a settlement', exact: true }).click();
    await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
    for (const [width, height] of WINDOWS) {
      await page.setViewportSize({ width, height });
      await page.waitForTimeout(300);
      const m = await page.evaluate(() => {
        const b = (s) => document.querySelector(s)?.getBoundingClientRect();
        return { pin: !!document.querySelector('.lk-dr-pin'), frame: b('.lk-dr-frame'), column: b('.lk-sl-column') };
      });
      expect(m.pin).toBe(true);
      expect(Math.abs(m.column.left - m.frame.left)).toBeLessThanOrEqual(1);
      expect(Math.abs(m.column.width - m.frame.width)).toBeLessThanOrEqual(1);
    }
  });
});
