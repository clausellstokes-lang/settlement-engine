/**
 * THE SEARCH FIELDS' TEMPORARY TEXT FITS ITS FIELD AT 390 (FIXES 8; the chair's order of 07:17 UTC on 2026-12-20). While a field is
 * empty its input takes the whole of its line (the room for the clear control is taken only while that control is drawn); the fixed
 * texts (the Compendium's hub, the Gallery, the Forge page's field) fit whole (the command palette left with G1): the input's scrollWidth is no more
 * than its clientWidth, measured while the placeholder shows; the texts with a name in them (a section's first entry, the Library's
 * first row) either fit or end in an ellipsis, never a hard cut.
 */
import { test, expect } from '@playwright/test';

const AUTH = { user: { id: 'mock-fit-e2e', email: 'fit@example.test', user_metadata: {} }, session: { access_token: 'mock-token' }, tier: 'free', role: 'user', displayName: 'Wanderer', isFounder: false, needsVerification: false, emailNotifications: true };

const read = (loc) => loc.evaluate((el) => ({
  shown: el.matches(':placeholder-shown'), text: el.getAttribute('placeholder'), scroll: el.scrollWidth, client: el.clientWidth,
  overflow: getComputedStyle(el).textOverflow,
}));
const fits = (m) => m.scroll <= m.client;
const fitsOrEllipsis = (m) => fits(m) || m.overflow === 'ellipsis';

async function open(browser, url, ready) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await context.newPage();
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* none */ } }, AUTH);
  await page.goto(url);
  const field = page.locator(ready);
  await field.waitFor({ timeout: 40_000 });
  await page.waitForFunction(() => !document.querySelector('[data-sf-route-loading]'), null, { timeout: 20_000 }).catch(() => {});
  return { context, page, field };
}

test.describe('at 390 by 844', () => {
  test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'the window is set by the case itself');

  test('the Compendium hub\'s text fits whole', async ({ browser }) => {
    const { context, field } = await open(browser, '/compendium', '#cx-global-search');
    const m = await read(field);
    expect(m.shown, 'the placeholder shows').toBe(true);
    expect(m.text).toBe('Search the Compendium: blacksmith');
    expect(m.scroll, `scrollWidth ${m.scroll} within clientWidth ${m.client}`).toBeLessThanOrEqual(m.client);
    await context.close();
  });
  test('a section\'s text (a name in it) fits or ends in an ellipsis', async ({ browser }) => {
    const { context, field } = await open(browser, '/compendium/powers', '#cx-section-search');
    const m = await read(field);
    expect(m.shown).toBe(true);
    expect(fitsOrEllipsis(m), JSON.stringify(m)).toBe(true);
    await context.close();
  });
  test('the Gallery\'s text fits whole', async ({ browser }) => {
    const { context, field } = await open(browser, '/gallery', '#gallery-search');
    const m = await read(field);
    expect(m.shown).toBe(true);
    expect(fits(m), JSON.stringify(m)).toBe(true);
    await context.close();
  });
  // RE-AIMED (POP-UPS 8, unit (6), G1: "Go to" leaves): the palette's field was read after Control+K; the same key now opens no
  // field and no dialog at the same place.
  test('the command palette is gone: Control+K opens no field', async ({ browser }) => {
    const { context, page } = await open(browser, '/gallery', '#gallery-search');
    await page.keyboard.press('Control+k');
    await page.waitForTimeout(1_000);
    await expect(page.getByRole('combobox', { name: 'Go to a page, a settlement or an NPC' })).toHaveCount(0);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await context.close();
  });
  test('the Forge page\'s Builder mode field (not drawn on a phone: at the desk, 1440 by 900) fits whole', async ({ browser }) => {
    test.setTimeout(120_000);
    const { context, page } = await open(browser, '/create', 'body');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Builder mode', exact: true }).click({ timeout: 15_000 });
    await page.getByRole('button', { name: 'Advanced', exact: true }).click({ timeout: 15_000 });
    const field = page.getByRole('textbox', { name: 'Search this section' });
    await field.waitFor({ timeout: 20_000 });
    const m = await read(field);
    expect(m.text).toBe('Search this section: blacksmith');
    expect(fits(m), JSON.stringify(m)).toBe(true);
    await context.close();
  });
  test('the Library\'s text (the first row\'s name in it) fits or ends in an ellipsis', async ({ browser }) => {
    test.setTimeout(120_000);
    const { context, page } = await open(browser, '/create', 'body');
    await page.setViewportSize({ width: 1440, height: 900 }); // forged and saved at the desk, as the other cases do; the window is then a phone's
    await page.getByRole('button', { name: /^Forge a town/ }).click();
    await expect(page.locator('aside.lk-dr .lk-dr__verbs--draft')).toHaveCount(1, { timeout: 60_000 });
    await page.locator('aside.lk-dr .lk-dr__verbs--draft .lk-act__press', { hasText: /^Save to Library$/ }).click();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').length), { timeout: 15_000 }).toBe(1);
    await page.evaluate(() => {
      const base = JSON.parse(localStorage.getItem('dnd_settlement_saves'))[0];
      const names = ['Ashford', 'Bram', 'Cinder', 'Dunmere', 'Elsby']; // the bar comes with the fifth settlement (row 799, 894f4549f6)
      localStorage.setItem('dnd_settlement_saves', JSON.stringify(names.map((name, i) => ({ ...base, id: `fit-${i}`, name, settlement: { ...base.settlement, name }, savedAt: Date.UTC(2026, 11, 20, 9) - i * 3600e3 }))));
    });
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/settlements');
    const field = page.locator('input.sf-library-search');
    await field.waitFor({ timeout: 30_000 });
    const m = await read(field);
    expect(m.text).toBe('Search this Library: Ashford');
    expect(fitsOrEllipsis(m), JSON.stringify(m)).toBe(true);
    await context.close();
  });
});
