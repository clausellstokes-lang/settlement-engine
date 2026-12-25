/**
 * WHAT IS WRITTEN FOR A SAMPLE SETTLEMENT, ON ITS PAGE IN THE GALLERY AND ON THE PAGE OF WHOEVER SAVED IT (SAMPLE WORDS, 2026-12-25).
 *
 * The real app. The words are this file's own (tests/helpers/sampleWordsOfMine.js), laid in by the
 * browser alone: the two modules that hold them are answered here, and nothing in the tree is changed. So the whole road is walked as it will be walked:
 * "Visit Cnocby" without an account, both words of the pair, another page, Back; one saved from an older visit, an institution removed, the
 * Library; and a shared copy. RE-AIMED the same day (SAMPLE WORDS I8): a visit was a draft on Create, saved from there; it is the sample's page now.
 *
 * TO LOOK AT IT: SAMPLE_WORDS_PICTURES=<folder> npx playwright test e2e/sample-words.spec.js --project chromium --trace off
 */
import { join } from 'node:path';
import { test, expect } from '@playwright/test';
import { SAMPLE_SETTLEMENTS } from '../src/data/sampleSettlements.js';
import { forgeSample } from '../scripts/sample-words.mjs';
import { wordsOfMine } from '../tests/helpers/sampleWordsOfMine.js';
import { saidRowsOf } from '../tests/helpers/sampleWordsGuard.js';
import { savedAs } from '../tests/helpers/sampleSaved.js';
import { writeShareVeil } from '../src/domain/display/galleryVeil.js';
import { CONFIGURED_URL } from '../playwright.config.js';
import { prepare, settle } from './support/pageProof.js';

const TOWN = forgeSample(SAMPLE_SETTLEMENTS[0]);
const WORDS = wordsOfMine(TOWN);
const [FIRST_ROW] = saidRowsOf(TOWN);
const SAID = WORDS.powers[FIRST_ROW.speaker].self.text;
const TOLD = 'Smoke comes first, then the roofs.';
const FORGED = TOWN.arrivalScene.slice(0, 60);
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };
const PICTURES = process.env.SAMPLE_WORDS_PICTURES;

const js = (/** @type {string} */ body) => ({ contentType: 'text/javascript', body });
/** Lays the words in, for this browser alone. @param {import('@playwright/test').Page} page @param {{ wait?: number, fails?: boolean }} [how] */
async function layIn(page, { wait = 0, fails = false } = {}) {
  await page.route(/\/src\/data\/samples\/written\.js(\?|$)/, (r) => r.fulfill(js('export const WRITTEN_SAMPLES = ["sample-cnocby"];')));
  await page.route(/\/src\/data\/samples\/cnocby\.words\.json(\?|$)/, async (r) => {
    if (fails) { await r.abort(); return; }
    if (wait) await new Promise((done) => { setTimeout(done, wait); });
    await r.fulfill(js(`export default ${JSON.stringify(WORDS)};`)).catch(() => {});
  });
}
/** Every arrival scene the page has printed, frame by frame. @param {import('@playwright/test').Page} page */
const watch = (page) => page.addInitScript(() => {
  const seen = /** @type {string[]} */ ([]);
  /** @type {any} */ (window).__arrivals = seen;
  const look = () => { const now = document.querySelector('[data-testid="overview-place-arrival"]')?.textContent?.slice(0, 30); if (now && seen[seen.length - 1] !== now) seen.push(now); requestAnimationFrame(look); };
  look();
});
const arrivals = (/** @type {import('@playwright/test').Page} */ page) => page.evaluate(() => /** @type {any} */ (window).__arrivals);
const arrival = (/** @type {import('@playwright/test').Page} */ page) => page.locator('[data-testid="overview-place-arrival"]');
const pair = (/** @type {import('@playwright/test').Page} */ page) => page.locator('[data-dark-bar] [role="group"][aria-label="Text shown"]').filter({ visible: true });
const word = (/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ name) => pair(page).getByRole('button', { name, exact: true });
const saves = (/** @type {import('@playwright/test').Page} */ page) => page.evaluate(() => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]'));
const line = (/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ name) => page.locator('aside.lk-dr').getByRole('button', { name, exact: true }).filter({ visible: true }).first();
async function openTab(/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ group, /** @type {string} */ tab) {
  await page.getByRole('tab', { name: group, exact: true }).first().click();
  await page.locator(`#sf-tab-${tab}`).click();
  await expect(page.locator(`#sf-panel-${tab}`)).toBeVisible({ timeout: 15_000 });
}
async function picture(/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ name) {
  if (PICTURES) await page.screenshot({ path: join(PICTURES, `${name}-${page.viewportSize()?.width}.png`) });
}
/** The pair crowds nothing: inside the bar, over no other word of it, the name whole, and the page no wider than the window. @param {import('@playwright/test').Page} page */
async function crowdsNothing(page) {
  const wrong = await page.evaluate(() => {
    const bar = [...document.querySelectorAll('[data-dark-bar]')].find((b) => b.getClientRects().length);
    const mine = bar?.querySelector('[data-sample-text]');
    if (!bar || !mine) return ['no bar or no pair'];
    const out = document.documentElement.scrollWidth > innerWidth ? ['the page is wider than the window'] : [];
    const rects = (/** @type {Element} */ of, /** @type {boolean} */ inside) => {
      const all = /** @type {{ words: string, r: DOMRect }[]} */ ([]);
      const walk = document.createTreeWalker(of, NodeFilter.SHOW_TEXT);
      for (let n = walk.nextNode(); n; n = walk.nextNode()) if (n.textContent?.trim() && mine.contains(n) === inside) { const range = document.createRange(); range.selectNodeContents(n); all.push(...[...range.getClientRects()].map((r) => ({ words: String(n?.textContent), r }))); }
      return all;
    };
    const seal = bar.querySelector('[data-draft-seal] svg, .lk-db__seal svg')?.getBoundingClientRect();
    const others = [...rects(bar, false), ...(seal ? [{ words: 'the seal', r: seal }] : ['no seal'].map((words) => ({ words, r: new DOMRect() })))];
    const box = bar.getBoundingClientRect();
    for (const a of rects(bar, true)) {
      if (a.r.left < box.left || a.r.right > box.right) out.push(`${a.words} stands out of the bar`);
      for (const b of others) if (a.r.left < b.r.right && b.r.left < a.r.right && a.r.top < b.r.bottom && b.r.top < a.r.bottom) out.push(`${a.words} over ${b.words}`);
    }
    const name = rects(bar, false).find((x) => x.words.trim() === 'Cnocby');
    const holder = [...bar.querySelectorAll('*')].find((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent?.trim() === 'Cnocby'));
    if (!name || !holder) out.push('no name');
    for (let e = holder; name && e && e !== bar; e = /** @type {Element} */ (e.parentElement)) if (getComputedStyle(e).overflowX !== 'visible' && name.r.right > e.getBoundingClientRect().right + 1) out.push('the name is cut');
    return out;
  });
  expect(wrong).toEqual([]);
}
/** "Visit Cnocby" pressed, without an account: on the home page at a desk, on Forge at a phone's width. */
async function visit(/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ at = (page.viewportSize()?.width ?? 0) < 600 ? '/forge' : '/') { // a phone's home page ends with its first screen
  await page.goto(at);
  await page.getByRole('link', { name: 'Visit Cnocby' }).filter({ visible: true }).first().click();
  await expect(arrival(page)).toBeVisible({ timeout: 40_000 });
}
const seated = (/** @type {import('@playwright/test').Page} */ page) => page.addInitScript(() => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify({
  user: { id: 'mock-sample-words', email: 'maker@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Maker', isFounder: false, needsVerification: false, emailNotifications: true })); } catch { /* private mode */ } });

test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by each case itself'); test.setTimeout(180_000); });

for (const viewport of [DESK, { width: 820, height: 1180 }, PHONE]) {
  test(`${viewport.width}: visited without an account, it opens narrated, and the pair changes the text and nothing else`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await layIn(page);
    await watch(page);
    await visit(page);
    await expect(arrival(page)).toContainText(TOLD);
    await expect.poll(() => arrivals(page), 'the forge\'s own text was never seen first').toEqual([TOLD.slice(0, 30)]);
    await expect(word(page, 'Narrated')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByText('Available at launch').filter({ visible: true })).toHaveCount(1);
    await expect(page.getByText('Cnocby keeps its own counsel.')).toBeVisible();
    await picture(page, 'visited-narrated');

    await crowdsNothing(page);

    const [y, entries, address] = await page.evaluate(() => [scrollY, history.length, location.href]);
    await word(page, 'Simulated').click();
    await expect(arrival(page)).toContainText(FORGED);
    await expect(page.getByText('Cnocby keeps its own counsel.')).toHaveCount(0);
    expect(await page.evaluate(() => [scrollY, history.length, location.href])).toEqual([y, entries, address]);
    await picture(page, 'visited-simulated');

    // another page, on the same choice; Back; and the choice again
    await openTab(page, 'World', 'npcs');
    await expect(page.locator('#sf-panel-npcs')).not.toContainText('Nothing else will do.');
    await word(page, 'Narrated').click();
    await expect(page.locator('#sf-panel-npcs')).toContainText('Nothing else will do.');
    // what the powers say, on the page Power and in the search
    await openTab(page, 'Systems', 'power');
    await expect(page.locator('#sf-panel-power')).toContainText(SAID);
    await page.getByText(SAID).first().scrollIntoViewIfNeeded();
    await picture(page, 'power');
    await word(page, 'Simulated').click();
    await expect(page.locator('#sf-panel-power')).toContainText(FIRST_ROW.was.replaceAll("'", '\u2019'));
    await expect(page.locator('#sf-panel-power')).not.toContainText(SAID);
    await word(page, 'Narrated').click();
    await expect(page.locator('#sf-panel-power')).toContainText(SAID);
    await openTab(page, 'World', 'daily_life');
    await expect(page.locator('#sf-panel-daily_life')).toContainText('One lamp burns longer than the rest.');
    await openTab(page, 'Summary', 'dm_compass');
    await expect(page.locator('#sf-panel-dm_compass')).toContainText('A door that is never locked is locked tonight.');
    await picture(page, 'guidance');
    await page.goBack();
    await expect(page.locator('#sf-tab-overview')).toHaveAttribute('aria-selected', 'true');
    await page.goBack();
    await expect(page.locator('#sf-tab-daily_life')).toHaveAttribute('aria-selected', 'true');
    await expect(word(page, 'Narrated')).toHaveAttribute('aria-pressed', 'true');
  });
}

test('saved, an institution removed, opened from the Library: what speaks of it is gone, and the row holds the forge\'s own text', async ({ page }) => {
  await page.setViewportSize(DESK);
  await seated(page);
  await layIn(page);
  await watch(page);
  // a settlement saved from a visit before 2026-12-25, as the Library keeps it
  await page.addInitScript((row) => { try { if (!localStorage.getItem('dnd_settlement_saves')) localStorage.setItem('dnd_settlement_saves', JSON.stringify([row])); } catch { /* private mode */ } },
    { id: 'saved-cnocby', name: TOWN.name, tier: TOWN.tier, settlement: savedAs(TOWN), config: TOWN._config, seed: TOWN._seed, savedAt: '2026-12-24T10:00:00.000Z', timestamp: 1798106400000 });
  await page.goto('/settlements/saved-cnocby');
  await expect(arrival(page)).toContainText(TOLD, { timeout: 40_000 });
  await word(page, 'Simulated').click();
  await expect(arrival(page)).toContainText(FORGED);
  await word(page, 'Narrated').click();
  await expect(arrival(page)).toContainText(TOLD);
  await picture(page, 'saved');
  expect(JSON.stringify(await saves(page))).not.toMatch(/Smoke comes first|keeps its own counsel|Nothing else will do/);

  await openTab(page, 'Systems', 'services');
  await expect(page.getByText('The mill is louder than the talk.')).toBeVisible();
  await openTab(page, 'Systems', 'institutions');
  await line(page, 'Change institutions').click();
  const change = page.locator('[data-town-page="institution"]');
  await expect(change.locator('[data-town-choice]').first()).toBeVisible({ timeout: 20_000 });
  await change.getByRole('button', { name: 'Mill', exact: true }).first().click();
  await expect(line(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await line(page, 'Save').click();
  await expect(change).toHaveCount(0, { timeout: 40_000 });
  await openTab(page, 'Systems', 'services');
  await expect(page.getByText('The mill is louder than the talk.')).toHaveCount(0);
  await openTab(page, 'Systems', 'economics');
  await expect(page.getByText('Coin moves slowly here, and never unseen.'), 'what speaks of other things stands').toBeVisible();
  await expect.poll(async () => (await saves(page))[0]?.settlement?.institutions?.some((/** @type {any} */ i) => i.name === 'Mill')).toBe(false);

  // the Library: a new opening, "Narrated" at first, and no forged text before it
  await page.locator('nav[aria-label="Primary"]').getByRole('button', { name: 'Library', exact: true }).filter({ visible: true }).first().click();
  await expect(page).toHaveURL(/\/settlements$/);
  await page.evaluate(() => { /** @type {any} */ (window).__arrivals.length = 0; });
  await page.getByRole('button', { name: /^Visit/ }).first().click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 20_000 });
  await openTab(page, 'Summary', 'overview');
  await expect(arrival(page)).toContainText(TOLD);
  expect(new Set(await arrivals(page))).toEqual(new Set([TOLD.slice(0, 30)]));
  for (const size of [DESK, { width: 820, height: 1180 }, PHONE]) {
    await page.setViewportSize(size);
    await expect(word(page, 'Narrated')).toBeVisible();
    await crowdsNothing(page);
    await picture(page, 'library');
  }
  expect(JSON.stringify(await page.evaluate(() => ({ ...localStorage })))).not.toMatch(/Smoke comes first|keeps its own counsel|Nothing else will do/);
});

test('words that come too late, or not at all, leave the forge\'s own text standing', async ({ browser }) => {
  for (const how of [{ wait: 25_000 }, { fails: true }]) {
    const page = await (await browser.newContext({ viewport: DESK })).newPage();
    await layIn(page, how);
    await watch(page);
    await visit(page);
    await expect(arrival(page)).toContainText(FORGED);
    await page.waitForTimeout(1500);
    expect(await arrivals(page), JSON.stringify(how)).toEqual([TOWN.arrivalScene.slice(0, 30)]);
    await expect(pair(page)).toHaveCount(0);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.close();
  }
});

for (const viewport of [DESK, PHONE]) {
  test(`${viewport.width}: a shared copy with its secrets hidden, and a private link, show the forge's own text and no pair`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport })).newPage();
    await layIn(page);
    for (const slug of ['dunham', 'party-dunham']) {
      await prepare(page, { server: 'configured' }, TOWN, `sample-words-shared-${viewport.width}`);
      await page.goto(`${CONFIGURED_URL}/gallery/${slug}`, { waitUntil: 'load', timeout: 45_000 });
      await settle(page);
      await expect(arrival(page)).toContainText(FORGED, { timeout: 30_000 });
      await expect(page.getByText(TOLD)).toHaveCount(0);
      await expect(page.locator('[data-sample-text]')).toHaveCount(0);
    }
    await page.close();
  });
}

/** The Gallery's row of the sample as its server answers it: its secrets shown, its maker named, read and commented on. */
const SHARED = { id: 'srv-cnocby', public_slug: 'cnocby', name: TOWN.name, tier: TOWN.tier, data: savedAs(TOWN), gallery_share_dm: true, pressed: true, gallery_member_overrides: writeShareVeil({}, []),
  published_at: '2026-11-30T10:00:00Z', view_count: 1204, comment_count: 128, maker_name: 'The Keeper of the Maps' };
for (const viewport of [DESK, { width: 820, height: 1180 }, PHONE]) {
  test(`${viewport.width}: shared with its secrets shown, it stands narrated in the Gallery, and the pair crowds nothing`, async ({ browser }) => {
    const page = await (await browser.newContext({ viewport })).newPage();
    await layIn(page);
    await watch(page);
    await prepare(page, { server: 'configured' }, TOWN, `sample-words-gallery-${viewport.width}`);
    await page.route(/\/rpc\/get_gallery_dossier/, (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify([SHARED]) }));
    await page.goto(`${CONFIGURED_URL}/gallery/cnocby`, { waitUntil: 'load', timeout: 45_000 });
    await settle(page);
    await expect(arrival(page)).toContainText(TOLD, { timeout: 30_000 });
    expect(await arrivals(page), 'the forge\'s own text was never seen first').toEqual([TOLD.slice(0, 30)]);
    await expect(page.getByText('128 comments')).toBeVisible();
    await picture(page, 'gallery-narrated');
    await crowdsNothing(page);
    const [end, comments] = await Promise.all(['[data-dark-bar]', '[data-dark-bar] .lk-db__endlink:last-child'].map(async (at) => page.locator(at).last().boundingBox()));
    expect((comments?.x ?? 0) + (comments?.width ?? 0), 'the count of comments stands inside the bar').toBeLessThanOrEqual((end?.x ?? 0) + (end?.width ?? 0) - 16);
    await word(page, 'Simulated').click();
    await expect(arrival(page)).toContainText(FORGED);
    await word(page, 'Narrated').click();
    await openTab(page, 'Summary', 'dm_compass');
    await expect(page.locator('#sf-panel-dm_compass')).toContainText('A door that is never locked is locked tonight.');
    await page.close();
  });
}
