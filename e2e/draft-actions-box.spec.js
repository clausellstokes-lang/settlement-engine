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
 * (4) THE CARD OF NEXT STEPS LEADS TO THEM: each of its steps that names a control of the box (the save, the export) is walked
 *     with the box open and hidden (at a phone, the row's menu folded): the press opens what holds it and puts the keyboard's
 *     focus on that control, which is seen; no step is a dead press;
 * (5) A DIALOG A CONTROL OPENS FROM THE BOX stands over the page: the export's sheet is the topmost element at its centre.
 */
import { test, expect } from '@playwright/test';

const AUTH = (o) => ({
  user: { id: 'mock-draft-actions', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true, ...o,
});
const FREE = AUTH({});
const STAFF = AUTH({ tier: 'premium', role: 'admin', user: { id: 'mock-draft-actions-staff', email: 'staff@example.test', user_metadata: {} } });
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const ROW_WORDS = /^(Save to Library|Save with a free account|Buy this dossier|Save this settlement first|Export PDF)/;
/** The dark bar's three verbs, which follow the row's controls among the box's actions (START-DRAFT-ACTIONS-2 unit 2). */
const BAR_VERBS = ['How it was made', 'Forge again', 'Start over'];

async function madeDraft(page, viewport, auth = null) {
  await page.setViewportSize(viewport);
  if (auth) {
    await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth);
  }
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
}
/** Every control of the row's words on the page, and whether each stands inside the bookmarks (the box or the row's menu); the card
 * of next steps' own steps, which bear the same words and lead to the box, are the card's and are not counted. */
const rowControls = (page) => page.evaluate((src) => {
  const words = new RegExp(src);
  return [...document.querySelectorAll('button')].filter((b) => words.test((b.textContent || '').trim()))
    .filter((b) => !b.closest('[role="region"][aria-label="What is next for this dossier"]'))
    .map((b) => ({ words: (b.textContent || '').trim(), inBookmarks: !!b.closest('.lk-dr__verbs--draft') }));
}, ROW_WORDS.source);
/** Whether an element is the topmost at its own centre. */
const topmost = (loc) => loc.evaluate((el) => {
  const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
  return !!t && (t === el || el.contains(t));
});
const focused = (loc) => loc.evaluate((el) => document.activeElement === el);
const coach = (page) => page.getByRole('region', { name: 'What is next for this dossier' });
/** Move the card of next steps to the step whose label is `words`, and press it. */
async function pressStep(page, card, words) {
  for (let i = 0; i < 6; i += 1) {
    const step = card.getByRole('button', { name: words, exact: true });
    if (await step.count()) { await step.click(); return; }
    await card.getByRole('button', { name: 'Next' }).click();
  }
  throw new Error(`no step "${words}"`);
}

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
    // own presses are read (a line's help mark is no action)
    const drawn = await actions.locator('.lk-act__press').evaluateAll((bs) => bs.map((b) => ({ words: b.textContent.trim(), fill: getComputedStyle(b).backgroundColor })));
    expect(drawn[0].words).toBe('Save to Library');
    for (const d of drawn) expect(d.fill, `${d.words}: a plain line`).toBe('rgba(0, 0, 0, 0)');
    // the purchase control's waiting line is not drawn beside the save where a save is possible (the chair's T-39 point 5 (b))
    expect(drawn.map((d) => d.words)).not.toContain('Save this settlement first');
    expect(await topmost(save), 'the save is topmost at its centre').toBe(true);
    await save.click();
    await expect(actions.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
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

  test('(1)(3) at a phone: no row under the card; "Actions" in the docked row opens them, the save first; a press saves', async ({ page }) => {
    await madeDraft(page, PHONE, FREE);
    expect((await rowControls(page)).filter((c) => !c.inBookmarks), 'no control of the row outside the bookmarks').toEqual([]);
    const more = page.locator('.lk-dr-row__more');
    await more.locator('summary').click();
    const first = more.locator('.lk-dr-row__menu .lk-act__press').first();
    await expect(first).toBeVisible();
    await expect(first).toHaveText('Save to Library');
    await first.click();
    await expect(more.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
  });

  test('(4) at 1,440 the card\'s save and export steps lead to the box, open and hidden; (5) the export\'s sheet stands over the page', async ({ page }) => {
    await madeDraft(page, DESK, STAFF);
    const card = coach(page);
    await expect(card).toBeVisible({ timeout: 20_000 });
    const box = page.locator('aside.lk-dr');
    const details = box.locator(':scope > details');
    for (const [step, control] of [['Save to Library', /^Save to Library$/], ['Export PDF', /^Export PDF$/]]) {
      for (const hidden of [false, true]) {
        if (hidden) await box.locator('summary').click();
        await expect(details).toHaveJSProperty('open', !hidden);
        // back to the card's first step, then to this one
        while (await card.getByRole('button', { name: 'Back' }).count()) await card.getByRole('button', { name: 'Back' }).click();
        await pressStep(page, card, step);
        const target = box.locator('.lk-dr__actions').getByRole('button', { name: control });
        await expect(details).toHaveJSProperty('open', true);
        await expect(target).toBeVisible();
        await expect.poll(() => focused(target), { message: `${step}, box ${hidden ? 'hidden' : 'open'}: the focus on it` }).toBe(true);
        expect(await topmost(target)).toBe(true);
      }
    }
    // AT THE PAGE'S END, where the box has faded away, the save step still reaches the save
    await page.evaluate(() => { document.activeElement?.blur?.(); window.scrollTo(0, document.documentElement.scrollHeight); });
    await page.waitForTimeout(400);
    while (await card.getByRole('button', { name: 'Back' }).count()) await card.getByRole('button', { name: 'Back' }).click();
    await pressStep(page, card, 'Save to Library');
    const save = box.locator('.lk-dr__actions').getByRole('button', { name: /^Save to Library$/ });
    await expect.poll(() => focused(save), { message: 'at the page\'s end: the focus on the save' }).toBe(true);
    await expect(save).toBeVisible();
    // (5) the export's sheet, opened from the box, stands over the page and the site's chrome
    await box.locator('.lk-dr__actions').getByRole('button', { name: /^Export PDF$/ }).click();
    const sheet = page.getByRole('dialog').first();
    await expect(sheet).toBeVisible();
    expect(await topmost(sheet), 'the dialog is the topmost element at its centre').toBe(true);
    // and at the window's top, where the site's header and the toolbar stand: the dialog, not the chrome, is there
    const onTop = await page.evaluate(() => [10, 40, 80].map((y) => !!document.elementFromPoint(window.innerWidth / 2, y)?.closest('[role="dialog"]')));
    expect(onTop, 'the dialog over the site\'s chrome at 10, 40 and 80 px').toEqual([true, true, true]);
  });

  // ADDED BY THE CHAIR (T-38 point 3): at a phone's width each control is reached in the frame's phone form, folded and open.
  for (const [who, auth, words] of [['a free maker', FREE, ['Save to Library', ...BAR_VERBS]], ['a staff account', STAFF, ['Save to Library', 'Export PDF', ...BAR_VERBS]]]) {
    test(`(3) at a phone, ${who}: each control reached under the docked row's "Actions", folded then open, each topmost`, async ({ page }) => {
      await madeDraft(page, PHONE, auth);
      const more = page.locator('.lk-dr-row__more');
      await expect(more).toHaveJSProperty('open', false);
      for (const w of words) await expect(more.getByRole('button', { name: w, exact: true }), `${w}: folded away`).toBeHidden();
      await more.locator('summary').click();
      // the lines' own presses (S3): a line's help mark ("?") is no action
      const drawn = await more.locator('.lk-dr-row__menu .lk-act__press').evaluateAll((bs) => bs.map((b) => b.textContent.trim()));
      expect(drawn, 'the order: the save first').toEqual(words);
      for (const w of words) {
        const c = more.getByRole('button', { name: w, exact: true });
        await c.scrollIntoViewIfNeeded();
        await expect(c).toBeVisible();
        expect(await topmost(c), `${w}: topmost at its centre`).toBe(true);
      }
    });
  }

  test('(4) at a phone the card\'s save step opens the row\'s menu and puts the focus on the save', async ({ page }) => {
    await madeDraft(page, PHONE, FREE);
    const card = coach(page);
    await expect(card).toBeVisible({ timeout: 20_000 });
    const more = page.locator('.lk-dr-row__more');
    await expect(more).toHaveJSProperty('open', false);
    await pressStep(page, card, 'Save to Library');
    await expect(more).toHaveJSProperty('open', true);
    const save = more.locator('.lk-dr-row__menu').getByRole('button', { name: /^Save to Library$/ });
    await expect(save).toBeVisible();
    await expect.poll(() => focused(save)).toBe(true);
  });
});

/**
 * EVERY LINE OF A MADE DRAFT'S ACTIONS STANDS INSIDE THE BOX (the twentieth chair's T-42 points 3 (a) and 5 (c) (i)). After the save
 * the purchase line ("Unlock all exports for this settlement") ran out of the box on one line, past its column and onto the sheet. In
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
    const holder = list.closest('aside.lk-dr, .lk-dr-row__menu');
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
      await madeDraft(page, viewport, FREE);
      const more = page.locator('.lk-dr-row__more');
      const docked = viewport.width < 1280;
      if (docked) await more.locator('summary').click();
      const list = page.locator(docked ? '.lk-dr-row__menu .lk-dr__verbs--draft' : 'aside.lk-dr .lk-dr__verbs--draft');
      await expect(list.getByRole('button', { name: /^Save to Library$/ })).toBeVisible();
      const unsaved = await lines(page);
      expect(unsaved.map((x) => x.words), 'positive control: the save is measured (no waiting line beside it, T-39 point 5 (b)), then the bar\'s three verbs').toEqual(['Save to Library', ...BAR_VERBS]);
      for (const x of unsaved) expect(x, `unsaved, "${x.words}"`).toMatchObject({ inside: true, cut: false });
      await list.getByRole('button', { name: /^Save to Library$/ }).click();
      await expect(list.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });
      if (docked && !(await page.locator('.lk-dr-row__menu').isVisible())) await more.locator('summary').click();
      await expect(list.getByRole('button', { name: 'Unlock exports' })).toBeVisible();
      const saved = await lines(page);
      expect(saved.map((x) => x.words), 'positive control: the purchase line after the save is measured').toContain('Unlock exports');
      for (const x of saved) expect(x, `saved, "${x.words}"`).toMatchObject({ inside: true, cut: false });
    });
  }
});
