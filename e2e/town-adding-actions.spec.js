/**
 * THE ADDING ACTIONS IN THE BOOKMARK (TOWN SECOND 2, R1 and R2 of the twenty-fourth chair's word of 06:05 UTC on 2026-12-20; the
 * owner's words of about 05:38 UTC: "remove them and then add in the bookmark in the appropriate tab abd subtabs actions"; and of
 * about 05:19 UTC: at a phone's width a town is read, not changed). On the maker's own saved town, at 1440 by 900 (the box) and at
 * 820 by 1180 (the docked row's "Actions"), with Edit mode off and on: on each of the six pages ONE more line of the bookmark's
 * "Actions", a little apart: "Change institutions", "Add NPC", "Change crises", "Change trade goods", "Change settlement", "Change resources"; pressed, it opens the page
 * that adds and takes out, under that page's own heading; nothing follows it but "Hide marks", the marks' own line; no plus is drawn anywhere on a settlement's pages. A made draft, a canon
 * town and a visitor draw none (another reader: tests/ui/townPagesAddingActions.test.jsx); at 390 by 844 none is drawn. In Edit mode the line is added to the verbs that stand
 * there (Stop Editing first), never in their place; in read mode, while purchases are closed, no other action stands.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-town-adding', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const PAGES = [
  // RE-AIMED (7bab10f2fc, REMOVING 1 (k): one page a kind adds and takes out): old, "Add institution", "Add crisis", "Add trade good"
  // over "Add an institution", "Add a crisis", "Add a trade good"; new, the line and its page's heading say "Change ...".
  ['Systems', 'institutions', 'institution', 'Change institutions', 'Change institutions'],
  ['World', 'npcs', 'person', 'Add NPC', 'Add NPC'],
  ['Summary', 'crisis', 'crisis', 'Change crises', 'Change crises'],
  ['Systems', 'economics', 'trade', 'Change trade goods', 'Change trade goods'],
  // PLACE (the owner's orders 98 and 99 of 2026-12-24): two more pages hold a line of their own
  ['Summary', 'overview', 'place', 'Change settlement', 'Change settlement'],
  ['Systems', 'resources', 'resources', 'Change resources', 'Change resources'],
];
const DESK = { width: 1440, height: 900 };
const TABLET = { width: 820, height: 1180 };
const PHONE = { width: 390, height: 844 };

/** The bookmark's actions where they stand: the box's own list, or the docked row's menu opened. */
async function actions(page) {
  await page.mouse.move(0, 0);
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) {
    if (!(await more.evaluate((d) => d.open))) await more.locator('summary').click();
    return page.locator('.lk-dr-row__menu[aria-label="Actions"]'); // RE-AIMED (2026-12-24): under the row in the page's flow, no longer inside its press
  }
  return page.locator('aside.lk-dr .lk-dr__actions');
}

/** Forges a town as the maker, keeps it, and returns its id (left on the made draft's page). */
async function forge(page, viewport, user = MAKER) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { if (a) localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, user);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
}
async function save(page) {
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 15_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  return id;
}
async function open(page, id) {
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
}
/** Opens a page by its group and its tab; false where the page is not listed. */
async function openTab(page, group, id) {
  const tab = page.locator(`#sf-tab-${id}`);
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  if (!(await tab.isVisible().catch(() => false))) return false;
  await tab.click();
  await expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 15_000 });
  return true;
}
/** Every adding line drawn (visible) in the document. */
const drawnAdding = (page) => page.evaluate(() => [...document.querySelectorAll('[data-town-add]')].filter((e) => e.getClientRects().length > 0).length);
const drawnPlus = (page) => page.evaluate(() => [...document.querySelectorAll('.ek-mark--add, [data-mark="plus"]')].filter((e) => e.getClientRects().length > 0).length);

for (const viewport of [DESK, TABLET]) {
  test(`at ${viewport.width} by ${viewport.height}: each of the six pages holds its adding action in "Actions", before "Hide marks" alone; pressed, it opens its adding page; no plus; Edit mode off and on`, async ({ page }) => {
    test.setTimeout(300_000);
    await forge(page, viewport);
    const id = await save(page);
    for (const editMode of [false, true]) {
      await open(page, id);
      if (editMode) {
        await page.evaluate(() => window.__store.getState().setEditMode(true));
        await expect.poll(() => page.evaluate(() => window.__store.getState().editMode), 'positive control: the bit is set by force').toBe(true);
        // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site,
        // EDITOR OUT 1): old, the bit on drew the old editor's Stop Editing; new, it draws none.
        await expect(page.getByRole('button', { name: /^Stop editing$/ }), 'no Stop Editing').toHaveCount(0);
      }
      for (const [group, tabId, kind, words, heading] of PAGES) {
        expect(await openTab(page, group, tabId), `${tabId} listed`).toBe(true);
        const box = await actions(page);
        const lines = box.locator('li.lk-dr__act');
        // the line is added to the actions that stand there: in Edit mode its verbs stand above it (Stop Editing first); in read mode,
        // while purchases are closed, every rung is hidden (DossierRail.jsx :: hideNotYetUsable) and the line stands alone
        if (editMode) {
        // RE-AIMED (the owner's order of 13:15 UTC, the chair's ruling of 14:02 UTC on 2026-12-20: the old paid editor left the site,
        // EDITOR OUT 1): old, in the old editor its verbs stood above the line (Stop Editing first);
          // new, the bit set by force, the line stands as on the read face: no Stop Editing among the actions.
          await expect(box.getByRole('button', { name: /^Stop editing$/ }), `${tabId}: no Stop Editing`).toHaveCount(0);
        }
        // RE-AIMED (6cc78bf585, the owner's order: "Hide marks" in the bookmark): old, the line stood last of all; new, the marks' own
        // line alone may follow it, and only on a page that draws marks.
        const last = lines.first();
        await expect(last.locator(`[data-town-add="${kind}"]`), `${tabId}: first among the actions`).toBeVisible();
        const marks = await page.locator(`#sf-panel-${tabId} button.ek-mark`).count();
        expect(await lines.locator('.lk-act__press').allTextContents(), `${tabId}: the line, then the marks' own`).toEqual(marks ? [words, 'Hide marks'] : [words]);
        await expect(last.locator('.lk-act__press')).toHaveText(words);
        await expect(last, 'a little apart').toHaveClass(/lk-dr__act--apart/);
        expect(await box.locator('[data-town-add]').count(), `${tabId}: one adding action`).toBe(1);
        expect(await drawnPlus(page), `${tabId}: no plus`).toBe(0);
        await last.locator('.lk-act__press').click();
        await expect(page.getByRole('heading', { level: 2, name: heading }), `${tabId}: its adding page`).toBeVisible({ timeout: 15_000 });
        expect(await drawnAdding(page), 'the adding page draws no adding action').toBe(0);
        await (await actions(page)).getByRole('button', { name: /^Cancel$/ }).click();
        await expect(page.getByRole('heading', { level: 2, name: heading })).toHaveCount(0);
      }
      // a page with no adding action: Foundations. RE-AIMED (PLACE, the owner's orders 98 and 99 of 2026-12-24): old, the Overview drew none;
      // new, it holds "Change settlement" and is one of the pages above.
      expect(await openTab(page, 'Summary', 'substrate')).toBe(true);
      expect(await drawnAdding(page), 'Foundations draws none').toBe(0);
    }
  });
}

// ANOTHER READER is held by tests/ui/townPagesAddingActions.test.jsx (a kit that is not the maker's): in the dev server's local mode
// every signed-in face on the same browser storage opens the town as its maker, so a browser cannot stand a stranger up here.
test('none for a made draft, a canon town and a visitor (1440 by 900)', async ({ page, browser }) => {
  test.setTimeout(300_000);
  await forge(page, DESK);
  for (const [group, tabId] of PAGES) {
    await openTab(page, group, tabId);
    expect(await drawnAdding(page), `made draft, ${tabId}`).toBe(0);
    expect(await drawnPlus(page), `made draft, ${tabId}: no plus`).toBe(0);
  }
  const id = await save(page);
  // CANON: the saved row marked canon
  await page.evaluate(() => {
    const rows = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]');
    rows[0].phase = 'canon'; rows[0].canonizedAt = new Date().toISOString();
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(rows));
  });
  await open(page, id);
  expect(await page.locator('#sf-tab-crisis').count() + 1, 'positive control: the page is drawn').toBeGreaterThan(0);
  for (const [group, tabId] of PAGES) {
    await openTab(page, group, tabId);
    expect(await drawnAdding(page), `canon, ${tabId}`).toBe(0);
  }
  const saves = await page.evaluate(() => localStorage.getItem('dnd_settlement_saves'));
  // A VISITOR (no one signed in): the same browser storage, the town no longer canon
  for (const who of [null]) {
    const ctx = await browser.newContext({ viewport: DESK });
    await ctx.addInitScript(([a, rows]) => {
      try { if (a) localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); localStorage.setItem('dnd_settlement_saves', rows); } catch { /* private mode */ }
    }, [who, saves.replace('"canon"', '"draft"').replace(/"canonizedAt":"[^"]*"/, '"canonizedAt":null')]);
    const p = await ctx.newPage();
    await p.goto(`/settlements/${encodeURIComponent(String(id))}`);
    await p.waitForLoadState('networkidle');
    for (const [group, tabId] of PAGES) {
      if (await p.locator('[role="tabpanel"]').isVisible()) await openTab(p, group, tabId);
      expect(await drawnAdding(p), `a visitor, ${tabId}`).toBe(0);
      expect(await drawnPlus(p)).toBe(0);
    }
    await ctx.close();
  }
});

test('at 390 by 844 no adding action is drawn on any of the six pages', async ({ page }) => {
  test.setTimeout(240_000);
  await forge(page, PHONE);
  const id = await save(page);
  await open(page, id);
  for (const [group, tabId, kind] of PAGES) {
    expect(await openTab(page, group, tabId), `${tabId} listed`).toBe(true);
    await expect(page.locator(`#sf-panel-${tabId}`), 'positive control: the page is drawn').toBeVisible();
    // RE-AIMED (2d17f23a96, PHONE VIEW 1: a phone reads a town): old, the line in the document and not drawn; new, not there at all
    expect(await page.locator(`[data-town-add="${kind}"]`).count(), `${tabId}: the line is not in the document`).toBe(0);
    expect(await drawnAdding(page), `${tabId}: none drawn`).toBe(0);
    expect(await drawnPlus(page), `${tabId}: no plus`).toBe(0);
  }
});

// THE WARNING STANDS ON THE PAPER (the twenty-fourth chair's note of about 06:57 UTC on 2026-12-20, AA-11 point 4 (e); the owner's
// refusal of boxed cards, AA-9 point 4): on "Change institutions", the warning of a row that does not fit draws no border on any side and
// no ground. Red on the tree before the style (`dee0c2a44`), where `.tp-warn` drew a side bar.
test('at 1440 by 900 an adding page\'s warning draws no border on any side and no ground', async ({ page }) => {
  test.setTimeout(240_000);
  await forge(page, DESK);
  const id = await save(page);
  await open(page, id);
  expect(await openTab(page, 'Systems', 'institutions')).toBe(true);
  await (await actions(page)).locator('[data-town-add="institution"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Change institutions' })).toBeVisible({ timeout: 15_000 });
  // RE-AIMED (LISTS 1): no warning stands in the list; it stands in the column under "What changes", while a name in red is chosen
  await expect(page.locator('.tp-list .tp-warning')).toHaveCount(0);
  await page.locator('[data-town-choice][data-town-red]').first().click();
  const warn = page.locator('.tp-pick [data-town-may-stop]');
  await expect(warn, 'positive control: a warning is drawn').toBeVisible();
  const look = await warn.evaluate((e) => {
    const s = getComputedStyle(e);
    return {
      borders: ['top', 'right', 'bottom', 'left'].filter((side) => s.getPropertyValue(`border-${side}-style`) !== 'none' && parseFloat(s.getPropertyValue(`border-${side}-width`)) > 0),
      ground: s.backgroundColor !== 'rgba(0, 0, 0, 0)' || s.backgroundImage !== 'none',
    };
  });
  expect(look, 'no border on any side, no ground').toEqual({ borders: [], ground: false });
});

// THE SEARCH FIELD'S LABEL IS SPOKEN, NOT DRAWN (the twenty-fourth chair's word of 09:13 UTC on 2026-12-20): on "Change institutions"
// the label's box is no larger than 1 px by 1 px; the field keeps its name.
test('at 1440 by 900 the adding page\'s search field draws no label', async ({ page }) => {
  test.setTimeout(240_000);
  await forge(page, DESK);
  const id = await save(page);
  await open(page, id);
  expect(await openTab(page, 'Systems', 'institutions')).toBe(true);
  await (await actions(page)).locator('[data-town-add="institution"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Change institutions' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('searchbox', { name: 'Search institutions' }), 'the field keeps its name').toBeVisible();
  const box = await page.locator('.tp-find__label').boundingBox();
  expect(box && box.width <= 1 && box.height <= 1, `the label's box ${JSON.stringify(box)}`).toBe(true);
});

// T8, THE PEOPLE PAGE'S LINES END BEFORE THE MARKS (the twenty-fourth chair's AA-9 point 8 (d); way (a) granted at 09:47 UTC on
// 2026-12-20): on the maker's saved town, where the eye and the quill stand at the row's right, every People row's words end before the
// marks, at 1440 and at 768. On a reader's page (the kit off) the row's right padding stays 0 px.
/** For each People row with marks: how far its words run past the marks' left edge (0 or less is clear). */
const overMarks = (page) => page.evaluate(() => [...document.querySelectorAll('.lk-people-person')].map((row) => {
  const lead = row.querySelector('.lk-people-line'); const marks = row.querySelector('.ek-marks');
  if (!lead || !marks) return null;
  const m = marks.getBoundingClientRect(); let right = 0;
  for (const n of lead.childNodes) {
    if (n.nodeType === 1 && n.classList.contains('ek-marks')) continue;
    const r = document.createRange(); r.selectNodeContents(n);
    for (const rc of r.getClientRects()) if (rc.top < m.bottom && rc.bottom > m.top) right = Math.max(right, rc.right);
  }
  return { name: row.querySelector('.lk-entry__name')?.textContent, over: Math.round(right - m.left) };
}).filter(Boolean));
test('T8: on the maker\'s saved town every People row\'s words end before the marks, at 1440 and at 768; a reader\'s row keeps no right padding', async ({ page, browser }) => {
  test.setTimeout(300_000);
  await forge(page, DESK);
  const id = await save(page);
  for (const width of [1440, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await open(page, id);
    expect(await openTab(page, 'World', 'npcs')).toBe(true);
    const rows = await overMarks(page);
    expect(rows.length, 'positive control: the rows carry their marks').toBeGreaterThan(3);
    expect(rows.filter((r) => r.over > 0), `at ${width}: rows whose words run under the marks`).toEqual([]);
  }
  // A READER'S PAGE: the same town, no one signed in; the kit is off and the row's right padding computes to 0 px, as before
  const saves = await page.evaluate(() => localStorage.getItem('dnd_settlement_saves'));
  const ctx = await browser.newContext({ viewport: DESK });
  await ctx.addInitScript((rows) => { try { localStorage.setItem('dnd_settlement_saves', rows); } catch { /* private mode */ } }, saves);
  const p = await ctx.newPage();
  await p.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(p.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  expect(await openTab(p, 'World', 'npcs')).toBe(true);
  expect(await p.locator('[data-edit-kit="on"]').count(), 'positive control: the kit is off').toBe(0);
  const pads = await p.evaluate(() => [...document.querySelectorAll('.lk-people-person')].map((r) => getComputedStyle(r).paddingRight));
  expect(pads.length, 'positive control: the reader\'s page lists people').toBeGreaterThan(3);
  expect([...new Set(pads)]).toEqual(['0px']);
  await ctx.close();
});

// THE DIE STANDS AT THE EDGE WHERE THE OLD WORD STOOD (the twenty-fourth chair's word of 09:47 UTC on 2026-12-20, point 4): on a made
// draft at 1440 by 900 (where the roll is drawn), the die's drawn outline (its stroke's outer edge) stands within 1 px of the History
// head's text edge (the town's name, left) and of the People head row's end (right). The target keeps its size.
/** The die's outline in the page: the rectangle's box grown by half its stroke. */
const dieInk = (loc) => loc.evaluate((btn) => {
  const rect = btn.querySelector('svg rect'); const svg = rect.ownerSVGElement; const b = rect.getBoundingClientRect();
  const half = (parseFloat(getComputedStyle(svg).strokeWidth) || 2) * (svg.getBoundingClientRect().width / 24) / 2;
  const t = btn.getBoundingClientRect();
  return { left: b.left - half, right: b.right + half, target: [Math.round(t.width), Math.round(t.height)] };
});
test('at 1440 by 900 the die\'s outline stands at the edge where the old word stood (History: the text\'s left edge; People: the row\'s end)', async ({ page }) => {
  test.setTimeout(240_000);
  await forge(page, DESK);
  expect(await openTab(page, 'World', 'history')).toBe(true);
  const hDie = page.getByRole('button', { name: 'Regenerate history' });
  await expect(hDie, 'positive control: the die is drawn').toBeVisible();
  const h = await dieInk(hDie);
  const nameLeft = await page.locator('#sf-panel-history .lk-history-head .lk-sechead__text').evaluate((e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().left; });
  expect(Math.abs(h.left - nameLeft), `History: the outline's left ${h.left} against the name's ${nameLeft}`).toBeLessThanOrEqual(1);
  expect(h.target, 'the target keeps its size').toEqual([44, 44]);
  expect(await openTab(page, 'World', 'npcs')).toBe(true);
  const pDie = page.getByRole('button', { name: 'Regenerate NPCs' });
  await expect(pDie).toBeVisible();
  const p = await dieInk(pDie);
  const rowEnd = await page.locator('#sf-panel-npcs .lk-people-head').evaluate((e) => { const r = e.getBoundingClientRect(); return r.right - parseFloat(getComputedStyle(e).paddingRight); });
  expect(Math.abs(p.right - rowEnd), `People: the outline's right ${p.right} against the row's end ${rowEnd}`).toBeLessThanOrEqual(1);
  expect(p.target).toEqual([44, 44]);
});

// STEP 5, THREE FAULTS OF THE ADDING PAGES' LOOK (AA-7 point 5 (i)), at 1440 by 900 on "Change institutions": (T1) the title stands on
// the page's own paper (no ground of its own); (T2) a row carries no small triangle; (T3) the list and the column
// beside it, there from the start (LISTS 1), take the sheet's width together (the head's own width).
test('STEP 5 at 1440 by 900: the adding page\'s title on the paper, no triangle on a row, the list and its column across the sheet', async ({ page }) => {
  test.setTimeout(240_000);
  await forge(page, DESK);
  const id = await save(page);
  await open(page, id);
  expect(await openTab(page, 'Systems', 'institutions')).toBe(true);
  await (await actions(page)).locator('[data-town-add="institution"]').click();
  await expect(page.getByRole('heading', { level: 2, name: 'Change institutions' })).toBeVisible({ timeout: 15_000 });
  const look = await page.evaluate(() => {
    const top = getComputedStyle(document.querySelector('.tp-page .ek-page__top'));
    const line = document.querySelector('.tp-page .tp-class__head');
    const after = getComputedStyle(line, '::after').content;
    const sheet = document.querySelector('.tp-page').getBoundingClientRect();
    const list = document.querySelector('.tp-page .tp-list').getBoundingClientRect();
    const column = document.querySelector('.tp-page .tp-pick').getBoundingClientRect();
    const gap = parseFloat(getComputedStyle(document.querySelector('.tp-page .tp-body')).columnGap);
    const pad = parseFloat(getComputedStyle(document.querySelector('.tp-page')).paddingRight) || 0;
    return { ground: top.backgroundColor, triangle: after, apart: Math.round(column.left - list.right - gap), listEnd: Math.round(column.right), sheetEnd: Math.round(sheet.right - pad) };
  });
  expect(look.ground, 'T1: the title strip has no ground of its own').toBe('rgba(0, 0, 0, 0)');
  expect(['none', 'normal', '""'], 'T2: no triangle on a row').toContain(look.triangle);
  expect(look.sheetEnd - look.listEnd, `T3: the list and its column end at the sheet's end (${look.listEnd} of ${look.sheetEnd})`).toBeLessThanOrEqual(1);
  expect(look.apart, 'T3: nothing but the page\'s own gap between the two').toBe(0);
});
