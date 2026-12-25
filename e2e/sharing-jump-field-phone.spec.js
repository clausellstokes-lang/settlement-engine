/**
 * THE SEARCH, "Jump to" AND "Actions" ON A PHONE'S SHARING PAGE (until 2026-12-25 "Jump to" was a field) (EDIT TABS 8, unit (P45); the owner's picture 45): at 390 by 844 on a maker's
 * saved town, the Community tab, its Sharing page, the row's two presses CLOSED, the search's own words stand whole,
 * and each closed press is as wide as its words and its mark. The cause measured: Edit mode, always on for the maker,
 * gives every section fold's summary a room of 6.5rem at its right for the marks' column (styles/editKit.css), and the row's
 * "Actions" is a section fold by its two classes, so it took about twice its words' width and the field kept 93 px of 364.
 * The cure is one rule of the row's own sheet (organic/dossierRail.css). RE-AIMED (2d17f23a96, PHONE VIEW 1: a phone reads, so Edit
 * mode is off there): old, Edit mode on at 390; new, it is held off at 390, and the same is read at 620 too, a tablet's width, where
 * the row stands and Edit mode is on, the case that drew the fault. No word, colour or size of letters is read here.
 * The real app through the repository's own browser seam (a free maker by `settlement_mock_auth`).
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const FREE = {
  user: { id: 'mock-jump-field', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};

// RE-AIMED (the owner's words of 2026-12-25: "bring the jump to dropdown (on the same row as action)"): the field is gone; what is read is that the
// search's own words stand whole beside "Jump to" and "Actions", which stand on the search's line, and that each is as wide as its words and its mark
test('at 390 and 620 on the Sharing page the search\'s words stand whole beside the closed "Jump to" and "Actions", each as wide as its words and mark', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by the case itself');
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, FREE);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 60_000 });
  await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => String(JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]?.id ?? ''));
  expect(id, 'positive control: the draft was saved').toBeTruthy();

  for (const [width, kit] of [[390, 0], [620, 1]]) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await page.getByRole('tab', { name: 'Community', exact: true }).click({ timeout: 30_000 });
  await page.getByRole('tab', { name: 'Sharing', exact: true }).click();
  await expect(page.locator('[data-sharing-form]')).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.lk-sl-jump .lk-dr-row__more > summary.lk-dr-row__ctl'), 'positive control: the row\'s two presses stand').toHaveText(['Jump to', 'Actions']);
  await expect(page.locator('.lk-sl-jump .lk-dr-row__more[open]'), 'both closed').toHaveCount(0);
  await expect(page.locator('[data-edit-kit="on"]'), `positive control: Edit mode at ${width}`).toHaveCount(kit);
  await page.waitForTimeout(800);

  const m = await page.evaluate(() => {
    const field = document.querySelector('[role="search"] input');
    const cs = getComputedStyle(field);
    const ctx = document.createElement('canvas').getContext('2d');
    ctx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const f = field.getBoundingClientRect();
    return {
      field: document.querySelectorAll('.lk-sl-jump select').length, hint: field.placeholder,
      ends: f.left + parseFloat(cs.paddingLeft) + ctx.measureText(field.placeholder).width,
      presses: [...document.querySelectorAll('.lk-sl-jump .lk-dr-row__more > summary.lk-dr-row__ctl')].map((el) => {
        const range = document.createRange(); range.selectNodeContents(el);
        const r = el.getBoundingClientRect();
        return { name: el.textContent, words: range.getBoundingClientRect().width, left: r.left, right: r.right, width: r.width,
          mark: getComputedStyle(el, '::after').content, markRoom: parseFloat(getComputedStyle(el).fontSize) * 1.5 };
      }),
    };
  });
  expect(m.field, 'no field in the row').toBe(0);
  expect(m.hint, 'positive control: the search has its words').toMatch(/^Search this dossier/);
  const [jump, actions] = m.presses;
  expect(m.ends, `"${m.hint}" ends before "Jump to"`).toBeLessThanOrEqual(jump.left);
  expect(jump.right, '"Jump to" ends before "Actions"').toBeLessThanOrEqual(actions.left);
  for (const press of m.presses) {
    expect(press.mark, `positive control: the closed mark stands after "${press.name}"`).not.toBe('none');
    expect(press.width, `the closed "${press.name}" is as wide as its words (${Math.round(press.words)} px) and its mark`).toBeLessThanOrEqual(Math.max(press.words + press.markRoom, 44));
  }
  }
});
