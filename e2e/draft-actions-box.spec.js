/**
 * A MADE DRAFT'S ACTIONS IN THE DOSSIER'S BOOKMARKS (DRAFT ACTIONS 1; the twentieth chair's T-35 point 2 (c), the owner's word of
 * 2026-12-15: "remove the save to draft and the export button (because we can add those to hte action options"). On Create's
 * made draft, in the real app through the repository's own browser seam (the local-data server and its mock sign-in, as
 * e2e/dossier-bookmarks-box.spec.js reaches the maker's page):
 * (1) NO ROW UNDER THE CARD: no control of the row stands outside the bookmarks, at a desk of 1,440 by 900 and at a phone's 390
 *     by 844;
 * (2) AT 1,440 THE BOX'S ACTIONS hold the save first, the one filled control, the topmost element at its centre; a press saves
 *     (as far as the local double goes) and the save then says it is saved; a visitor's save is the door to a free account;
 * (3) AT A PHONE'S WIDTH the docked row's "Actions" opens them, the save first; a press saves;
 * (4) RETIRED BY NAME (NEXT STEPS 2): the card of next steps' lead to the box, at 1,440 and at a phone, left with the card (the
 *     owner's word of 2026-12-15);
 * (5) WHAT A CONTROL OPENS FROM THE BOX stands in the box: the export's choices unfold under their press, their answers apart.
 */
import { test, expect } from '@playwright/test';
import { showExportLine } from './support/exportLine.js';
import { BUY_THIS_DOSSIER_ON } from '../src/config/buyThisDossier.js';
import { holdTheList, standsOnCreate } from './support/savedOnCreate.js';

const AUTH = (o) => ({
  user: { id: 'mock-draft-actions', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true, ...o,
});
const FREE = AUTH({});
const STAFF = AUTH({ tier: 'premium', role: 'admin', user: { id: 'mock-draft-actions-staff', email: 'staff@example.test', user_metadata: {} } });
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const ROW_WORDS = /^(Save to Library|Save with a free account|Buy this dossier|Save this settlement first|Export dossier)/;
/** The dark bar's three verbs, which followed the row's controls among the box's actions (START-DRAFT-ACTIONS-2 unit 2).
 *  RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 and 19:48 UTC on 2026-12-20; the chair's M-ACT (1)): they leave a made town's
 *  Actions, and nothing stands in their place; each case below that listed them after the row's controls finds them absent. */
const BAR_VERBS = ['How it was made', 'Forge again', 'Start over'];

async function madeDraft(page, viewport, auth = null) {
  await page.setViewportSize(viewport);
  if (auth) {
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth);
  }
  await page.goto('/create');
  // RE-AIMED (CURES BROWSER 1): signed out the title is the one gold button "Forge a settlement" (CURES LOOK 3, unit (27));
  // a member's forge reads "Forge a town"
  await page.getByRole('button', auth ? { name: /^Forge a town/ } : { name: 'Forge a settlement', exact: true }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
}
/** Every control of the row's words on the page, and whether each stands inside the bookmarks (the box or the row's menu). */
const rowControls = (page) => page.evaluate((src) => {
  const words = new RegExp(src);
  return [...document.querySelectorAll('button')].filter((b) => words.test((b.textContent || '').trim()))
    .map((b) => ({ words: (b.textContent || '').trim(), inBookmarks: !!b.closest('.lk-dr__verbs--draft') }));
}, ROW_WORDS.source);
/** Whether an element is the topmost at its own centre. */
const topmost = (loc) => loc.evaluate((el) => {
  const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
  return !!t && (t === el || el.contains(t));
});

test.describe('A MADE DRAFT\'S ACTIONS ARE THE BOOKMARKS\' ACTIONS', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  test('(1)(2) at 1,440: no row under the card; the save first in the box, a line like every other, topmost; a press saves', async ({ page }) => {
    await madeDraft(page, DESK, FREE);
    const actions = page.locator('aside.lk-dr .lk-dr__actions');
    const save = actions.getByRole('button', { name: /^Save to Library$/ });
    await expect(save).toBeVisible();
    const row = await rowControls(page);
    expect(row.length, 'positive control: the save is on the page').toBeGreaterThan(0);
    expect(row.filter((c) => !c.inBookmarks), 'no control of the row outside the bookmarks').toEqual([]);
    // S3 (X-4 point 2 (c)): the save is a line like every other, no filled button (it was "the one filled control"); the lines'
    // own presses are read. RE-AIMED (2026-12-21, POP-UPS 5; the owner's order "Remove the ? And their associated text"): OLD "a
    // line's help mark is no action" (a "?" stood beside a line); NEW no line of the box draws a "?" or a note.
    await expect(actions.locator('.lk-act__help, .lk-pill, .lk-pill__tip, [role="tooltip"]'), 'no "?" and no note in the box').toHaveCount(0);
    const drawn = await actions.locator('.lk-act__press').evaluateAll((bs) => bs.map((b) => ({ words: b.textContent.trim(), fill: getComputedStyle(b).backgroundColor })));
    expect(drawn[0].words).toBe('Save to Library');
    for (const d of drawn) expect(d.fill, `${d.words}: a plain line`).toBe('rgba(0, 0, 0, 0)');
    // the purchase control's waiting line is not drawn beside the save where a save is possible (the chair's T-39 point 5 (b))
    expect(drawn.map((d) => d.words)).not.toContain('Save this settlement first');
    expect(await topmost(save), 'the save is topmost at its centre').toBe(true);
    await save.click();
    // SAVED ON CREATE: old, the line read "Saved to Library"; new, the saved settlement's own page takes the draft's place
    await expect(standsOnCreate(page)).toBeVisible({ timeout: 10_000 });
  });

  test('(2) at 1,440 a visitor\'s save reads "Save to Library" and its press opens the sign-in', async ({ page }) => {
    await madeDraft(page, DESK);
    // X-4 point 2 (c): signed out the line reads as the signed-in save reads ("Save with a free account" before S3)
    const door = page.locator('aside.lk-dr .lk-dr__actions').getByRole('button', { name: 'Save to Library', exact: true });
    await expect(door).toBeVisible();
    expect((await rowControls(page)).filter((c) => !c.inBookmarks)).toEqual([]);
    await door.click();
    await expect(page.getByRole('dialog')).toBeVisible({ timeout: 10_000 });
  });

  // RE-AIMED (2026-12-24, "it creates a box"): what the row's "Actions" unfolds stands under the row in the page's flow (`.lk-dr-row__menu`,
  // the row's neighbour), no longer inside its press; folded, its lines are there and are not drawn.
  test('(1)(3) at a phone: no row under the card; "Actions" in the docked row opens them, the save first; a press saves', async ({ page }) => {
    await madeDraft(page, PHONE, FREE);
    expect((await rowControls(page)).filter((c) => !c.inBookmarks), 'no control of the row outside the bookmarks').toEqual([]);
    const more = page.locator('.lk-dr-row__more[data-part="actions"]');
    const menu = page.locator('.lk-dr-row__menu[aria-label="Actions"]');
    await more.locator('summary').click();
    const first = menu.locator('.lk-act__press').first();
    await expect(first).toBeVisible();
    await expect(first).toHaveText('Save to Library');
    await first.click();
    await expect(standsOnCreate(page), 'SAVED ON CREATE: the saved page in the draft\'s place').toBeVisible({ timeout: 10_000 });
  });

  // (4) at 1,440, the card of next steps' save and export steps leading to the box: RETIRED BY NAME (NEXT STEPS 2).
  // RE-AIMED: OLD the sheet a dialog over the page and the site's chrome; NEW a part of the page where its press stands, no dialog
  // (POP-UPS 7, unit (5), cff58ef4da: the sign-in is the one pop-up kept), its title marked, its answers apart and each reached.
  test('(5) at 1,440 the export\'s choices, opened from the box, unfold in the box under their press', async ({ page }) => {
    // RE-AIMED 2026-12-25 (the owner: "the export dossier needs to be hidden from all bookmarks"): no bookmark draws the line before
    // launch, for the staff either (the case below); what it opens stays proved, the rule struck in this browser alone.
    await showExportLine(page);
    await madeDraft(page, DESK, STAFF);
    const box = page.locator('aside.lk-dr');
    const press = box.locator('.lk-dr__actions').getByRole('button', { name: /^Export dossier$/ });
    await press.click();
    const part = box.getByRole('region', { name: 'Export dossier', exact: true });
    await expect(part).toBeVisible();
    await expect(page.locator('[role="dialog"], [role="alertdialog"], [aria-modal]'), 'no dialog').toHaveCount(0);
    await expect(part.getByRole('heading', { name: 'Export dossier' }), 'the mark goes to its title').toBeFocused();
    const answers = [part.getByRole('button', { name: 'Cancel', exact: true }), part.getByRole('button', { name: 'Export PDF', exact: true })];
    for (const a of answers) {
      await a.scrollIntoViewIfNeeded();
      expect(await topmost(a), 'the answer is topmost at its centre').toBe(true);
    }
    // the two answers never lie over one another in the box's narrow column
    const [c, e] = await Promise.all(answers.map((a) => a.boundingBox()));
    expect(c.x + c.width <= e.x + 0.5 || c.y + c.height <= e.y + 0.5, `Cancel ${JSON.stringify(c)} clear of Export PDF ${JSON.stringify(e)}`).toBe(true);
    const held = await box.boundingBox();
    for (const r of [c, e]) expect(r.x >= held.x && r.x + r.width <= held.x + held.width, 'inside the box').toBe(true);
    await answers[0].click();
    await expect(part).toHaveCount(0);
    await expect(press, 'its press stands').toBeVisible();
  });

  for (const [who, auth] of [['a free maker', FREE], ['a staff account', STAFF]]) {
    test(`before launch no "Export dossier" in the box at 1,440: ${who} (the owner's order of 2026-12-25)`, async ({ page }) => {
      await madeDraft(page, DESK, auth);
      const actions = page.locator('aside.lk-dr .lk-dr__actions');
      await expect(actions.getByRole('button', { name: /^Save/ }), 'positive control: the box\'s lines are drawn').toBeVisible();
      await expect(actions.getByRole('button', { name: /Export/ })).toHaveCount(0);
    });
  }

  // ADDED BY THE CHAIR (T-38 point 3): at a phone's width each control is reached in the frame's phone form, folded and open.
  // RE-AIMED: at a phone's width no "Export dossier", for a staff account either (the owner's order of 2026-12-21, 0b580a3403)
  for (const [who, auth, words] of [['a free maker', FREE, ['Save to Library']], ['a staff account', STAFF, ['Save to Library']]]) {
    test(`(3) at a phone, ${who}: each control reached under the docked row's "Actions", folded then open, each topmost`, async ({ page }) => {
      await madeDraft(page, PHONE, auth);
      const more = page.locator('.lk-dr-row__more[data-part="actions"]');
      const menu = page.locator('.lk-dr-row__menu[aria-label="Actions"]');
      await expect(more).toHaveJSProperty('open', false);
      for (const w of words) {
        const line = menu.locator('.lk-act__press', { hasText: new RegExp(`^${w}$`) });
        await expect(line, `${w}: held`).toHaveCount(1);
        await expect(line, `${w}: folded away`).toBeHidden();
      }
      await more.locator('summary').click();
      // the lines' own presses (S3). RE-AIMED (2026-12-21, POP-UPS 5): OLD "a line's help mark ("?") is no action"; NEW the menu
      // draws no "?" and no note beside any line.
      const drawn = await menu.locator('.lk-act__press').evaluateAll((bs) => bs.map((b) => b.textContent.trim()));
      await expect(menu.locator('.lk-act__help, .lk-pill, .lk-pill__tip, [role="tooltip"]'), 'no "?" and no note in the menu').toHaveCount(0);
      expect(drawn, 'the order: the save first').toEqual(words);
      await expect(menu.getByRole('button', { name: 'Export dossier' }), 'no export at a phone\'s width').toHaveCount(0);
      for (const w of BAR_VERBS) await expect(menu.getByRole('button', { name: w, exact: true }), `no "${w}"`).toHaveCount(0);
      for (const w of words) {
        const c = menu.getByRole('button', { name: w, exact: true });
        await c.scrollIntoViewIfNeeded();
        await expect(c).toBeVisible();
        expect(await topmost(c), `${w}: topmost at its centre`).toBe(true);
      }
    });
  }

  // (4) at a phone, the card of next steps' save step opening the row's menu: RETIRED BY NAME (NEXT STEPS 2).
});

/**
 * EVERY LINE OF A MADE DRAFT'S ACTIONS STANDS INSIDE THE BOX (the twentieth chair's T-42 points 3 (a) and 5 (c) (i)). After the save
 * the purchase line ("Unlock this settlement’s dossier PDF") ran out of the box on one line, past its column and onto the sheet. In
 * the box (1,280, 1,440 and 1,920) and in the docked row's menu (390), a signed-in free maker's draft unsaved and then saved: each
 * action's drawn line (its button, and the launch note after it) lies inside the column of what holds it at both ends, and nothing
 * of it is cut (its scrolled width no more than its drawn width). No word of any line changes.
 */
test.describe('EVERY LINE OF A MADE DRAFT\'S ACTIONS STANDS INSIDE THE BOX', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });
  const lines = (page) => page.evaluate(() => {
    const list = document.querySelector('.lk-dr__verbs--draft');
    const holder = list.closest('aside.lk-dr, .lk-dr-row__menu[aria-label="Actions"]');
    const hb = holder.getBoundingClientRect(); const hs = getComputedStyle(holder);
    const col = { l: hb.left + parseFloat(hs.borderLeftWidth) + parseFloat(hs.paddingLeft), r: hb.right - parseFloat(hs.borderRightWidth) - parseFloat(hs.paddingRight) };
    return [...list.querySelectorAll(':scope > li')].filter((li) => li.getBoundingClientRect().height > 0).map((li) => {
      const parts = [...li.querySelectorAll('.lk-act__press, .lk-act__state, .lk-act__help')].filter((el) => el.getBoundingClientRect().width > 0);
      const l = Math.min(...parts.map((el) => el.getBoundingClientRect().left)); const r = Math.max(...parts.map((el) => el.getBoundingClientRect().right));
      const cut = [li, ...li.querySelectorAll('.lk-act, .lk-act__press')].some((el) => el.scrollWidth > el.clientWidth + 1);
      return { words: (li.querySelector('.lk-act__press')?.textContent || '').trim(), inside: l >= col.l - 0.5 && r <= col.r + 0.5, cut,
        line: [+l.toFixed(1), +r.toFixed(1)], column: [+col.l.toFixed(1), +col.r.toFixed(1)] };
    });
  });
  for (const viewport of [{ width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }, PHONE]) {
    test(`at ${viewport.width}, unsaved then saved: each line inside the column of what holds it, nothing cut`, async ({ page }) => {
      await holdTheList(page); // SAVED ON CREATE: the saved draft's own lines stand where the Library's list could not be read again
      await madeDraft(page, viewport, FREE);
      const more = page.locator('.lk-dr-row__more[data-part="actions"]');
      const docked = viewport.width < 1280;
      if (docked) await more.locator('summary').click();
      const list = page.locator(docked ? '.lk-dr-row__menu[aria-label="Actions"] .lk-dr__verbs--draft' : 'aside.lk-dr .lk-dr__verbs--draft');
      await expect(list.getByRole('button', { name: /^Save to Library$/ })).toBeVisible();
      const unsaved = await lines(page);
      expect(unsaved.map((x) => x.words), 'positive control: the save is measured (no waiting line beside it, T-39 point 5 (b)), and none of the bar\'s three verbs').toEqual(['Save to Library']);
      for (const x of unsaved) expect(x, `unsaved, "${x.words}"`).toMatchObject({ inside: true, cut: false });
      await list.getByRole('button', { name: /^Save to Library$/ }).click();
      await expect(list.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
      if (docked && !(await page.locator('.lk-dr-row__menu[aria-label="Actions"]').isVisible())) await more.locator('summary').click();
      // RE-AIMED TO THE SWITCH (CURES BROWSER 1): the purchase line is "Buy this dossier"'s, hidden for release by
      // src/config/buyThisDossier.js (CURES LOOK B 3, unit (64), the owner's word of 2026-12-16): while it is off no line
      // is drawn for it, and the saved lines are measured; turned on, the purchase line is measured as it stood.
      if (BUY_THIS_DOSSIER_ON) await expect(list.getByRole('button', { name: 'Unlock the dossier PDF' })).toBeVisible();
      else await expect(list.getByRole('button', { name: 'Unlock the dossier PDF' }), 'the purchase is hidden: no line for it').toHaveCount(0);
      const saved = await lines(page);
      if (BUY_THIS_DOSSIER_ON) expect(saved.map((x) => x.words), 'positive control: the purchase line after the save is measured').toContain('Unlock the dossier PDF');
      else expect(saved.map((x) => x.words).some((w) => /Saved to Library/.test(w)), 'positive control: the saved line is measured').toBe(true);
      for (const x of saved) expect(x, `saved, "${x.words}"`).toMatchObject({ inside: true, cut: false });
    });
  }
});
