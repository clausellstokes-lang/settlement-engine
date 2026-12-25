/**
 * A TOWN OPENS AT THE VERY TOP OF ITS OVERVIEW (the owner, 2026-12-25; GenerateWizard.jsx, useRoute.js), wherever the press that
 * forged it or opened it stood on its page: forged from the forge page, forged from the foot of the long form, opened by "Visit"
 * from the middle of the Library after another of its pages was open the last time, opened from the Gallery. And what the rule may not
 * touch: a reload, and Back to a page of the town, keep the page that was open and the place on it.
 */
import { test, expect } from '@playwright/test';
import { AUTH, makeSettlement, saveRecord, seedOf, settle, stillInit, stubGalleryBackend } from './support/pageProof.js';
import { standsOnCreate } from './support/savedOnCreate.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');
test.setTimeout(120_000);

const CONFIGURED = 'http://localhost:5174';
const y = (page) => page.evaluate(() => Math.round(window.scrollY));
const panel = (page, id) => expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 40_000 });

/** The Overview is open, the page stands at its very top, and stays there while its late parts come in. */
async function atTheTop(page) {
  await panel(page, 'overview');
  await expect(page.getByRole('tab', { name: 'Summary', exact: true }).first()).toHaveAttribute('aria-selected', 'true');
  await expect.poll(() => y(page)).toBe(0);
  await settle(page);
  await page.waitForTimeout(700);
  expect(await y(page), 'and stays there').toBe(0);
}
async function start(page, saves = []) {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript(stillInit, { seed: seedOf('town-opens-at-top'), storage: {
    settlement_mock_auth: JSON.stringify(AUTH.paid), ...(saves.length ? { dnd_settlement_saves: JSON.stringify(saves) } : {}),
  } });
}
/** Nine saved settlements, so that the Library is some windows long. */
async function nineSaves() {
  const town = await makeSettlement(process.cwd());
  return Array.from({ length: 9 }, (_, i) => {
    const s = saveRecord({ ...town, name: `Proofham ${i + 1}` });
    return { ...s, id: `proof-save-${i + 1}`, settlement: { ...s.settlement, id: `proof-save-${i + 1}` } };
  });
}
const scrollTo = async (page, to) => {
  await expect.poll(() => page.evaluate((at) => { window.scrollTo({ top: at, behavior: 'instant' }); return Math.abs(window.scrollY - at) < 2; }, to)).toBe(true);
};
/** Economics of the first saved settlement, scrolled down. */
async function economicsScrolled(page) {
  await page.goto('/settlements/proof-save-1');
  await panel(page, 'overview');
  await page.getByRole('tab', { name: 'Systems', exact: true }).first().click();
  await page.locator('#sf-tab-economics').click();
  await panel(page, 'economics');
  await settle(page);
  await scrollTo(page, 620);
  await page.waitForTimeout(400);
}

test('forged from the forge page, scrolled down', async ({ page }) => {
  await start(page);
  await page.setViewportSize({ width: 1440, height: 420 }); // a short window, so that the press stands under the fold
  await page.goto('/forge');
  const press = page.getByRole('button', { name: /^Forge a town/ });
  await press.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy({ top: 120, behavior: 'instant' }));
  expect(await y(page), 'control: the page was scrolled').toBeGreaterThan(50);
  await press.click();
  await atTheTop(page);
});

test('forged from the foot of the long form', async ({ page }) => {
  await start(page);
  await page.goto('/forge');
  await page.getByRole('button', { name: 'Builder mode', exact: true }).click();
  await page.getByRole('group', { name: 'Builder mode' }).getByRole('button', { name: /^Advanced$/ }).click();
  const press = page.getByRole('button', { name: 'Forge a settlement', exact: true }).last();
  await expect(press).toBeVisible();
  await settle(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await press.scrollIntoViewIfNeeded();
  expect(await y(page), 'control: the form is long and the press stands at its foot').toBeGreaterThan(400);
  await page.evaluate(() => { // where the page stands on every frame that shows the forging screen
    window.__forging = [];
    const look = () => { if (document.querySelector('.pr-forge')) window.__forging.push(Math.round(window.scrollY)); requestAnimationFrame(look); };
    look();
  });
  await press.click();
  await atTheTop(page);
  const forging = await page.evaluate(() => window.__forging);
  expect(forging.length, 'control: the forging screen was seen').toBeGreaterThan(10);
  expect([...new Set(forging)], 'the forging screen is seen from its top').toEqual([0]);
});

// RE-AIMED 2026-12-25 (SAMPLE WORDS I): a visit leads to the sample's page in the Gallery; was a draft on Forge, whose address did not change.
test('"Visit Cnocby" pressed at the foot of the Forge page', async ({ page }) => {
  await start(page);
  await page.setViewportSize({ width: 1440, height: 420 }); // a short window, so that the samples stand under the fold
  await page.goto('/forge');
  const visit = page.getByRole('link', { name: 'Visit Cnocby', exact: true });
  await expect(visit).toBeVisible({ timeout: 20_000 });
  await settle(page);
  await page.evaluate(() => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' }));
  await visit.scrollIntoViewIfNeeded();
  expect(await y(page), 'control: the page was scrolled to its foot').toBeGreaterThan(300);
  await visit.click();
  await atTheTop(page);
  await expect(page).toHaveURL(/\/gallery\/cnocby$/);
  await expect(page.getByRole('heading', { name: 'Cnocby' }).first(), 'and it is that settlement').toBeVisible();
});

test('opened by "Visit" from the middle of the Library, after another of its pages was open the last time', async ({ page }) => {
  await start(page, await nineSaves());
  await page.goto('/settlements');
  const visit = page.getByRole('button', { name: 'Visit Proofham 5', exact: true }).last();
  await visit.click();
  await panel(page, 'overview');
  await page.getByRole('tab', { name: 'Systems', exact: true }).first().click();
  await page.locator('#sf-tab-economics').click();
  await panel(page, 'economics');
  await scrollTo(page, 500);
  await page.getByRole('navigation').getByText('Library', { exact: true }).first().click();
  await expect(visit).toBeVisible({ timeout: 20_000 });
  await settle(page);
  await visit.evaluate((b) => b.scrollIntoView({ block: 'center', behavior: 'instant' }));
  expect(await y(page), 'control: the Library was scrolled').toBeGreaterThan(300);
  await visit.click();
  await expect(page).toHaveURL(/\/settlements\/proof-save-5/);
  await atTheTop(page);
});

test.describe('from the Gallery', () => {
  test.use({ baseURL: CONFIGURED });
  test('opened from a listing below the window\'s head', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 500 });
    await stubGalleryBackend(page, await makeSettlement(process.cwd()));
    await page.goto('/gallery');
    const listing = page.getByRole('button', { name: 'Visit Dunham', exact: true }).first();
    await expect(listing).toBeVisible({ timeout: 20_000 });
    await settle(page);
    await listing.evaluate((a) => a.scrollIntoView({ block: 'center', behavior: 'instant' }));
    expect(await y(page), 'control: the Gallery was scrolled').toBeGreaterThan(50);
    await listing.click();
    await expect(page).toHaveURL(/\/gallery\/dunham/);
    await atTheTop(page);
  });
});

/** The app's own scrolls from here on (`window.scrollTo`), kept on the window: a browser's restoring of a place is none of them. */
const listen = () => {
  window.__scrolls = [];
  const own = window.scrollTo.bind(window);
  window.scrollTo = (...to) => { window.__scrolls.push(JSON.stringify(to)); return own(...to); };
};
const scrolls = (page) => page.evaluate(() => window.__scrolls);

// THE PLACE ITSELF IS KEPT TOO (hooks/useTownPlace.js, the join of 2026-12-25): the browser alone lost it, a reload ending at the page's head and
// Back from another page of the site at its foot, because the page is still short when it puts the scroll back. The page of the town is
// kept, the reader stands where they stood, and nothing of the app moves it anywhere else.
const THE_PLACE = '[{"top":620,"behavior":"instant"}]';
const elsewhere = async (page) => (await scrolls(page)).filter((to) => to !== THE_PLACE);
const atThePlace = async (page) => {
  await expect.poll(() => y(page)).toBe(620);
  await page.waitForTimeout(900);
  expect(await y(page), 'and stays there while the late parts come in').toBe(620);
};
test('a reload of a saved settlement keeps the page of it that was open, at the place it had', async ({ page }) => {
  await page.addInitScript(listen);
  await start(page, await nineSaves());
  await economicsScrolled(page);
  await page.reload();
  await panel(page, 'economics');
  await settle(page);
  await expect(page.locator('#sf-panel-overview')).toHaveCount(0);
  await atThePlace(page);
  expect(await elsewhere(page)).toEqual([]);
});

// A made draft was the first of the two until a town not saved is asked about before it is left, and gone once it is left (generate/
// useLeavingCreate.js, e2e/leaving-create.spec.js): the page Back can still lead to on Create is that of the settlement saved there.
for (const what of ['a settlement saved on the forge page', 'a saved settlement']) {
  test(`Back to ${what} keeps the page of it that was open, at the place it had`, async ({ page }) => {
    await page.addInitScript(listen);
    if (what === 'a saved settlement') {
      await start(page, await nineSaves());
      await economicsScrolled(page);
    } else {
      await start(page);
      await page.goto('/forge');
      await page.getByRole('button', { name: /^Forge a town/ }).click();
      await panel(page, 'overview');
      expect(await scrolls(page), 'control: the rule is heard as the town is forged').toContain('[{"top":0,"behavior":"instant"}]');
      await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
      await expect(standsOnCreate(page)).toBeVisible({ timeout: 20_000 });
      await page.getByRole('tab', { name: 'Systems', exact: true }).first().click();
      await page.locator('#sf-tab-economics').click();
      await panel(page, 'economics');
      await settle(page);
      await scrollTo(page, 620);
    }
    await page.getByRole('navigation').getByText('Compendium', { exact: true }).first().click();
    await expect(page).toHaveURL(/\/compendium$/);
    await expect.poll(() => y(page), 'another page opens at its head').toBe(0);
    await settle(page);
    await page.evaluate(() => { window.__scrolls.length = 0; });
    await page.goBack();
    await panel(page, 'economics');
    await settle(page);
    await expect(page.locator('#sf-panel-overview')).toHaveCount(0);
    await atThePlace(page);
    expect(await elsewhere(page)).toEqual([]);
  });
}
