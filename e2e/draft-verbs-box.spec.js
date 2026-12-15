/**
 * THE DARK BAR'S THREE VERBS STAND IN THE BOX'S ACTIONS (the twentieth chair's T-37 point 2 (b), START-DRAFT-ACTIONS-2 unit 2): on a
 * made draft, "How it was made", "Forge again" and "New Draft" leave the dark bar and stand among the box's actions after the save,
 * the purchase and the export, in the bar's order, each by its own logic. In the real app through the repository's browser seam:
 * (1) NO ACTION BECOMES UNREACHABLE: at 390, 768, 1,024, 1,280, 1,440 and 1,920, a signed-in free maker's draft: with the box open each
 *     action is seen and is the topmost element at its centre; with it hidden, one press of the ribbon brings them back (at a desk), and
 *     where the box does not stand, the docked row's "Actions" holds them (folded, then one press);
 * (2) EACH DOES FROM THE BOX WHAT IT DID IN THE BAR: the drawer opens over the page; a new roll is forged; New asks before an unsaved
 *     draft is discarded, then starts afresh;
 * (3) THE BAR KEEPS "BACK" ALONE among its controls, a quiet verb (unit 3): no box, its word underlined, its pressed area at the floor.
 */
import { test, expect } from '@playwright/test';

const FREE = {
  user: { id: 'mock-draft-verbs', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true,
};
const ACTIONS = ['Save to Library', 'How it was made', 'Forge again', 'Start over'];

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
}
const barButtons = (page) => page.evaluate(() => {
  const bar = [...document.querySelectorAll('div')].find((d) => d.style.position === 'sticky' && Number(d.style.zIndex) === 40);
  return [...bar.querySelectorAll('button')].map((b) => (b.getAttribute('aria-label') || b.textContent || '').trim());
});

test.describe('THE DARK BAR\'S THREE VERBS STAND IN THE BOX\'S ACTIONS', () => {
  test.beforeEach(async ({}, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'the windows are set by the case itself');
    test.setTimeout(180_000);
  });

  for (const viewport of [{ width: 390, height: 844 }, { width: 768, height: 1024 }, { width: 1024, height: 768 }]) {
    test(`(1) at ${viewport.width}, the docked row: folded, then one press of "Actions" reaches every action`, async ({ page }) => {
      await madeDraft(page, viewport);
      const more = page.locator('.lk-dr-row__more');
      await expect(more).toHaveJSProperty('open', false);
      for (const words of ACTIONS) await expect(more.getByRole('button', { name: words, exact: true }), `${words}: folded away`).toBeHidden();
      await more.locator('summary').click();
      await eachReached(page, '.lk-dr-row__menu', `${viewport.width}, the row's menu`);
    });
  }

  for (const viewport of [{ width: 1280, height: 800 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }]) {
    test(`(1) at ${viewport.width}, the box: open, every action reached; hidden, one press of the ribbon reaches them again`, async ({ page }) => {
      await madeDraft(page, viewport);
      const box = page.locator('aside.lk-dr');
      const details = box.locator(':scope > details');
      await expect(details).toHaveJSProperty('open', true);
      await eachReached(page, 'aside.lk-dr .lk-dr__actions', `${viewport.width}, open`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await box.locator('summary').click();
      await expect(details).toHaveJSProperty('open', false);
      for (const words of ACTIONS) await expect(box.getByRole('button', { name: words, exact: true }), `${words}: hidden with the box`).toBeHidden();
      await box.locator('summary').click();
      await expect(details).toHaveJSProperty('open', true);
      await eachReached(page, 'aside.lk-dr .lk-dr__actions', `${viewport.width}, after one press of the ribbon`);
    });
  }

  test('(2) at 1,440 each verb does from the box what it did in the bar', async ({ page }) => {
    await madeDraft(page, { width: 1440, height: 900 });
    const actions = page.locator('aside.lk-dr .lk-dr__actions');
    // the drawer: it opens over the page, whole inside the window, the topmost element at its centre
    await actions.getByRole('button', { name: 'How it was made', exact: true }).click();
    const drawer = page.getByRole('dialog', { name: 'How it was made' });
    await expect(drawer).toBeVisible();
    // the drawer slides in from the window's edge, as it did from the bar: measured once it has come to rest
    await expect.poll(() => drawer.evaluate((el) => getComputedStyle(el).transform === 'none' || /^matrix\(1, 0, 0, 1, 0, 0\)$/.test(getComputedStyle(el).transform))).toBe(true);
    expect(await topmost(drawer), 'the drawer is topmost at its centre').toBe(true);
    const r = await drawer.evaluate((el) => { const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: innerWidth, h: innerHeight }; });
    expect(r.l >= -1 && r.t >= -1 && r.r <= r.w + 1 && r.b <= r.h + 1, `the drawer whole inside the window: ${JSON.stringify(r)}`).toBe(true);
    await page.keyboard.press('Escape');
    await expect(drawer).toBeHidden();
    // a new roll: the town on the page is replaced
    const before = await page.locator('[role="tabpanel"]').innerText();
    await actions.getByRole('button', { name: 'Forge again', exact: true }).click();
    await expect.poll(async () => (await page.locator('[role="tabpanel"]').innerText()) !== before, { timeout: 40_000 }).toBe(true);
    // New: an unsaved draft of a signed-in maker asks first; confirmed, Create starts afresh
    await actions.getByRole('button', { name: 'Start over', exact: true }).click();
    await expect(page.getByText('Leave this draft?')).toBeVisible();
    await page.getByRole('button', { name: 'Discard and start new' }).click();
    await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible({ timeout: 20_000 });
  });

  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    test(`(3) at ${viewport.width} the bar keeps "Back" alone among its controls`, async ({ page }) => {
      await madeDraft(page, viewport);
      expect(await barButtons(page)).toEqual(['Back']);
      // "BACK" A QUIET VERB (START-DRAFT-ACTIONS-2 unit 3): no box (no fill, no border), its word underlined in the bar's light ink,
      // and its pressed area no smaller than the look's floor for a pressed thing (2.75rem by 2.75rem).
      const back = page.getByRole('button', { name: 'Back', exact: true });
      const m = await back.evaluate((el) => { const cs = getComputedStyle(el); const w = el.querySelector('span') || el; const ts = getComputedStyle(w); const b = el.getBoundingClientRect();
        return { w: b.width, h: b.height, fill: cs.backgroundColor, border: parseFloat(cs.borderTopWidth) + parseFloat(cs.borderLeftWidth), line: ts.textDecorationLine, rem: parseFloat(getComputedStyle(document.documentElement).fontSize) }; });
      expect(m.fill, 'no fill').toBe('rgba(0, 0, 0, 0)');
      expect(m.border, 'no border').toBe(0);
      expect(m.line, 'its word underlined').toContain('underline');
      expect(m.w, 'pressed area at least the floor wide').toBeGreaterThanOrEqual(2.75 * m.rem - 0.5);
      expect(m.h, 'pressed area at least the floor high').toBeGreaterThanOrEqual(2.75 * m.rem - 0.5);
    });
  }
});
