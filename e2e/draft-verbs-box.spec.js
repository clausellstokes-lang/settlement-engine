/**
 * THE DARK BAR'S THREE VERBS STAND IN THE BOX'S ACTIONS (the twentieth chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2): on a
 * made draft, "How it was made", "Forge again" and "New Draft" leave the dark bar and stand among the box's actions after the save,
 * the purchase and the export, in the bar's order, each by its own logic. In the real app through the repository's browser seam:
 * (1) NO ACTION BECOMES UNREACHABLE: at 390, 768, 1,024, 1,280, 1,440 and 1,920, a signed-in free maker's draft: with the box open each
 *     action is seen and is the topmost element at its centre; with it hidden, one press of the ribbon brings them back (at a desk), and
 *     where the box does not stand, the docked row's "Actions" holds them (folded, then one press);
 * (2) EACH DOES FROM THE BOX WHAT IT DID IN THE BAR: the drawer opens over the page; a new roll is forged; New asks before an unsaved
 *     draft is discarded, then starts afresh;
 * (3) THE BAR DRAWS NO CONTROL (DRAFT ACTIONS 8, S4, replacing "the bar keeps 'Back' alone", a quiet verb): the name and its line alone.
 * RE-AIMED BY POP-UPS 2 (the owner's words of 19:43 and 19:48 UTC on 2026-12-20; the chair's M-ACT (1)): the three verbs leave a made
 * town's Actions, and nothing stands in their place. (1) reaches the save and finds none of the three; (2) finds none of them and no
 * drawer, then the site bar's Forge asks "Leave without saving?" in place and starts afresh (M-ACT (3)).
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-draft-verbs', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const ACTIONS = ['Save to Library'];
const GONE = ['How it was made', 'Forge again', 'Start over', 'Change settings', 'Edit', 'Sign in to forge again'];

async function madeDraft(page, viewport, auth = FREE) {
  await page.setViewportSize(viewport);
  if (auth) await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, auth);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await expect(page.locator('.lk-dr-frame')).toHaveCount(1);
}
const topmost = (loc) => loc.evaluate((el) => {
  const b = el.getBoundingClientRect(); const t = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
  return !!t && (t === el || el.contains(t));
});
/** Each action, found by its words inside what holds the draft's actions, is seen and topmost at its centre. */
async function eachReached(page, holder, label) {
  for (const words of ACTIONS) {
    const c = page.locator(holder).getByRole('button', { name: words, exact: true });
    await expect(c, `${label}: "${words}" is seen`).toBeVisible();
    await c.scrollIntoViewIfNeeded();
    expect(await topmost(c), `${label}: "${words}" is topmost at its centre`).toBe(true);
  }
  for (const words of GONE) await expect(page.locator(holder).getByRole('button', { name: words, exact: true }), `${label}: no "${words}"`).toHaveCount(0);
}
test.describe('THE DARK BAR\'S THREE VERBS STAND IN THE BOX\'S ACTIONS', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }]) {
    test(`(1) at ${viewport.width}, the docked row: folded, then one press of "Actions" reaches every action`, async ({ page }) => {
      await madeDraft(page, viewport);
      const more = page.locator('.lk-dr-row__more[data-part="actions"]');
      await expect(more).toHaveJSProperty('open', false);
      // RE-AIMED (2026-12-24): its lines stand under the row in the page's flow, no longer inside its press; folded, they are not drawn
      for (const words of ACTIONS) {
        const line = page.locator('.lk-dr-row__menu[aria-label="Actions"] .lk-act__press', { hasText: new RegExp(`^${words}$`) });
        await expect(line, `${words}: held`).toHaveCount(1);
        await expect(line, `${words}: folded away`).toBeHidden();
      }
      await more.locator('summary').click();
      await eachReached(page, '.lk-dr-row__menu[aria-label="Actions"]', `${viewport.width}, the row's menu`);
    });
  }

  for (const viewport of [{ width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    test(`(1) at ${viewport.width}, the box: open, every action reached; hidden, one press of the ribbon reaches them again`, async ({ page }) => {
      await madeDraft(page, viewport);
      const box = page.locator('aside.lk-dr');
      // RE-AIMED BY CURES REDS 1 (X-4 point 2 (f), BOX FOLDS 1): the box folds by its two parts, each by its own head line, and
      // the shut ribbon left; "hidden" is the actions' part folded by its own line, "one press" that line again.
      const details = box.locator('details[data-part="actions"]');
      await expect(details).toHaveJSProperty('open', true);
      await eachReached(page, 'aside.lk-dr .lk-dr__actions', `${viewport.width}, open`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await details.locator('summary').click();
      await expect(details).toHaveJSProperty('open', false);
      for (const words of ACTIONS) await expect(box.getByRole('button', { name: words, exact: true }), `${words}: hidden with the box`).toBeHidden();
      await details.locator('summary').click();
      await expect(details).toHaveJSProperty('open', true);
      await eachReached(page, 'aside.lk-dr .lk-dr__actions', `${viewport.width}, after one press of the ribbon`);
    });
  }

  test('(2) at 1,440 none of the three verbs stands in the box, and no drawer opens', async ({ page }) => {
    await madeDraft(page, { width: 1440, height: 900 });
    const actions = page.locator('aside.lk-dr .lk-dr__actions');
    await expect(actions.getByRole('button', { name: 'Save to Library', exact: true }), 'positive control: the actions are drawn').toBeVisible();
    for (const words of GONE) await expect(page.getByRole('button', { name: words, exact: true }), `no "${words}" on the page`).toHaveCount(0);
    await expect(page.getByRole('dialog', { name: 'How it was made' })).toHaveCount(0);
    // THE WAY BACK (M-ACT (3)): the site bar's Forge; an unsaved draft of a signed-in maker asks first; confirmed, Create starts afresh
    await page.locator('nav[aria-label="Primary"]').getByRole('button', { name: 'Forge', exact: true }).filter({ visible: true }).first().click();
    await expect(page.locator('[data-question]').getByText('Leave without saving?')).toBeVisible();
    await page.getByRole('button', { name: 'Discard', exact: true }).click();
    await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible({ timeout: 20_000 });
  });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test(`(3) at ${viewport.width} the bar draws no control: the town's name and its line alone`, async ({ page }) => {
      await madeDraft(page, viewport);
      // THE BAR DRAWS NO CONTROL (DRAFT ACTIONS 8, S4; the chair's re-aim of 22:20 UTC, replacing "the bar keeps 'Back' alone"): on a
      // made draft the dark bar holds no button and no link; the way back to the form is the bookmarks' "Change settings". The bar is
      // found by its own hook wherever it stands.
      const m = await page.evaluate(() => {
        const bar = document.querySelector('[data-dark-bar]');
        return { controls: [...bar.querySelectorAll('button, a[href], [role="button"], [role="link"], input, select, textarea')].map((e) => e.outerHTML.slice(0, 80)),
          text: bar.textContent.trim() };
      });
      expect(m.text, 'positive control: the bar holds the town\'s name').not.toBe('');
      expect(m.controls, 'no control on the dark').toEqual([]);
    });
  }
});
