/**
 * e2e/visit-samples.spec.js: EVERY "VISIT" OF THE THREE SAMPLE SETTLEMENTS LEADS TO ITS PAGE IN THE GALLERY (the owner's order of 2026-12-25; SAMPLE WORDS I).
 *
 * At 1440 by 900, 820 by 1180 and 390 by 844, from every page that offers one, twice over: where the site runs without a server (the page is drawn from the
 * sample's own record) and with a stand-in that answers as the server does. A press goes to /gallery/<name>, the page stands at its very top on the
 * Overview, nothing is forged and nothing saved, and Back leads to where the press was. The home page holds its cards from a tablet's width on: on a phone
 * it ends with its first screen (home/LandingBelowFold.jsx is not drawn there).
 *
 * TO LOOK AT IT: SAMPLE_VISIT_PICTURES=<folder> npx playwright test e2e/visit-samples.spec.js --project chromium --trace off
 */
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import { SAMPLE_SETTLEMENTS } from '../src/data/sampleSettlements.js';
import { writeShareVeil } from '../src/domain/display/galleryVeil.js';
import { readRecord, slugOf } from '../scripts/sample-records.mjs';
import { CONFIGURED_URL } from '../playwright.config.js';
import { MOCK_HOST } from './support/pageProof.js';

const SAMPLES = SAMPLE_SETTLEMENTS.map((s) => ({ name: s.name, slug: slugOf(s), record: readRecord(s) }));
const THREE = SAMPLES.map((s) => s.name);
const byName = (/** @type {string} */ name) => /** @type {typeof SAMPLES[number]} */ (SAMPLES.find((s) => s.name === name));
/** [the page, its address, the samples it offers in their order, whether a phone draws them] @type {Array<[string, string, string[], boolean]>} */
const PAGES = [
  ['the home page', '/home', ['Cnocby', ...THREE], false],
  ['Forge', '/forge', THREE, true],
  ['About', '/about', ['Cnocby', 'Cnocby'], true],
  ['the empty Library', '/settlements', THREE, true],
];
const WIDTHS = [{ width: 1440, height: 900 }, { width: 820, height: 1180 }, { width: 390, height: 844 }];
const PICTURES = process.env.SAMPLE_VISIT_PICTURES;

/** The Gallery's row of a sample, as the server answers it. @param {typeof SAMPLES[number]} s @param {number} i */
const rowOf = ({ name, slug, record }, i) => ({ id: `srv-${slug}`, public_slug: slug, name, tier: record.tier, population: record.population, data: record, gallery_share_dm: true, pressed: true,
  gallery_member_overrides: writeShareVeil({}, []), gallery_importable: true, published_at: '2026-11-30T10:00:00Z', view_count: 120 + i, comment_count: 2 });
/** A server that holds the three in its Gallery beside two settlements of other people. @param {import('@playwright/test').Page} page @param {{ asked: string[] }} heard */
async function answersAsTheServer(page, heard) {
  const rows = SAMPLES.map(rowOf);
  const tile = ({ data: _data, ...row }) => row;
  const others = ['Dunham', 'Ashford'].map((name, i) => ({ ...tile(rows[0]), id: `srv-other-${i}`, name, public_slug: `0123456789a${i}` }));
  await page.route(`https://${MOCK_HOST}/**`, async (route) => {
    const fn = /rpc\/([a-z_]+)/.exec(route.request().url())?.[1] ?? '';
    let given = {};
    try { given = route.request().postDataJSON() || {}; } catch { given = {}; }
    heard.asked.push(fn);
    const body = fn === 'list_gallery_dossiers' ? [...rows.map(tile), ...others] : fn === 'get_gallery_dossier' ? rows.filter((r) => r.public_slug === given.dossier_slug) : /^get_/.test(fn) ? null : [];
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(body) });
  });
}

/** The page's own ways to the samples, all drawn (the home page draws its cards as they are reached). @param {import('@playwright/test').Page} page @param {number} count */
async function waysOf(page, count) {
  const all = page.locator('main').getByRole('link', { name: /^Visit (Cnocby|Mossgate|Black Crag)$/ });
  await expect(async () => {
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    expect(await all.count()).toBe(count);
  }).toPass({ timeout: 45_000 });
  return all;
}

/** The sample's page stands: at its very top, on the Overview, with its own words. @param {import('@playwright/test').Page} page @param {string} name */
async function stands(page, name) {
  const { slug, record } = byName(name);
  await expect(page).toHaveURL(new RegExp(`/gallery/${slug}$`));
  await expect(page.locator('[data-testid="overview-place-arrival"]')).toContainText(record.arrivalScene.slice(0, 50), { timeout: 30_000 });
  await expect(page.locator('#sf-tab-overview')).toHaveAttribute('aria-selected', 'true');
  await expect(page.locator('[data-dark-bar] .lk-db__name')).toHaveText(name);
  expect(await page.evaluate(() => scrollY), 'at its very top').toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'no wider than the window').toBe(true);
}
/** What the browser holds of a forging or a save. @param {import('@playwright/test').Page} page */
const kept = (page) => page.evaluate(async () => {
  const { useStore } = await import('/src/store/index.js');
  const s = useStore.getState();
  return { settlement: s.settlement?.name ?? null, active: s.activeSaveId, rows: JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').length };
});
/** Nothing that only a row has is drawn, and nothing says that it is missing. */
const ROW_ALONE = /\b\d+ views?\b|\b\d+ comments?\b|Shared \d|\bReport\b|\bImport\b|\bCommunity\b/;

test.beforeEach(({ page: _page }, testInfo) => { test.skip(testInfo.project.name === 'mobile-safari', 'the window is set by each case itself'); test.setTimeout(240_000); });

for (const viewport of WIDTHS) {
  for (const server of ['no server', 'a server']) {
    for (const [where, path, names, onPhone] of PAGES) {
      if (viewport.width < 640 && !onPhone) continue;
      test(`${viewport.width} by ${viewport.height}, ${server}, ${where}: every "Visit" leads to the sample's page, and Back to the press`, async ({ browser, baseURL }) => {
        const origin = server === 'a server' ? CONFIGURED_URL : baseURL;
        for (let i = 0; i < names.length; i += 1) {
          const context = await browser.newContext({ viewport, baseURL: origin });
          const page = await context.newPage();
          const heard = { asked: /** @type {string[]} */ ([]) };
          if (server === 'a server') await answersAsTheServer(page, heard);
          /** @type {string[]} */ const forged = [];
          page.on('request', (r) => { if (r.url().includes('/functions/v1/engine-generate')) forged.push(r.url()); });
          await page.goto(path);
          const way = (await waysOf(page, names.length)).nth(i);
          await expect(way).toHaveAttribute('href', `/gallery/${byName(names[i]).slug}`);
          await way.scrollIntoViewIfNeeded();
          const from = await page.evaluate(() => location.pathname);
          // how high it stands as it is pressed: a press through Playwright may scroll it out from under the header first
          await page.evaluate(() => document.addEventListener('click', (e) => { window.__stood = /** @type {Element} */ (e.target).closest('a')?.getBoundingClientRect().top; }, { capture: true, once: true }));
          await way.click();
          await stands(page, names[i]);
          const stood = await page.evaluate(() => window.__stood);
          const said = await page.locator('main').innerText();
          if (server === 'a server') { expect(said).toMatch(ROW_ALONE); expect(heard.asked).toContain('get_gallery_dossier'); } else expect(said).not.toMatch(ROW_ALONE);
          expect(forged, 'nothing is forged').toEqual([]);
          expect(await kept(page), 'and nothing kept').toEqual({ settlement: null, active: null, rows: 0 });
          if (PICTURES && where === (viewport.width < 640 ? 'Forge' : 'the home page') && (viewport.width < 640 || i > 0)) await page.screenshot({ path: join(PICTURES, `${byName(names[i]).slug}-${viewport.width}-${server === 'a server' ? 'served' : 'own'}.png`), fullPage: true });
          await page.goBack();
          await expect(page).toHaveURL(new RegExp(`${from}$`));
          await expect(way).toBeInViewport({ timeout: 30_000 });
          await expect.poll(async () => Math.abs(((await way.boundingBox())?.y ?? 0) - stood), { message: 'at the height it was pressed at', timeout: 10_000 }).toBeLessThan(3);
          await context.close();
        }
      });
    }
  }
}

test('a new tab opens it, and so does its address alone, and a page of it keeps its place for Back', async ({ context }) => {
  const page = await context.newPage();
  await page.goto('/forge');
  const way = (await waysOf(page, 3)).nth(1);
  const [other] = await Promise.all([context.waitForEvent('page'), way.click({ modifiers: ['ControlOrMeta'] })]);
  await stands(other, 'Mossgate');
  await expect(page).toHaveURL(/\/forge$/);
  await other.getByRole('tab', { name: 'World', exact: true }).first().click();
  await expect(other.locator('#sf-tab-npcs')).toHaveAttribute('aria-selected', 'true');
  await other.goBack();
  await expect(other.locator('#sf-tab-overview')).toHaveAttribute('aria-selected', 'true');
});

test('a server that fails, refuses or stays silent leaves the page standing', async ({ browser }) => {
  for (const how of ['fails', 'refuses', 'silent']) {
    const page = await (await browser.newContext({ baseURL: CONFIGURED_URL })).newPage();
    await page.route(`https://${MOCK_HOST}/**`, async (route) => {
      if (how === 'fails') await route.abort();
      else if (how === 'refuses') await route.fulfill({ status: 500, contentType: 'application/json', body: '{"message":"no"}' });
      // silent: never answered
    });
    await page.goto('/gallery/black-crag');
    await stands(page, 'Black Crag');
    await expect(page.getByRole('alert')).toHaveCount(0);
    await page.close();
  }
});

test('with a settlement not saved on Create the question about leaving stands first', async ({ page }) => {
  await page.goto('/forge');
  await page.locator('main').getByRole('button', { name: /^Forge/ }).first().click();
  await expect(page.locator('#sf-tab-overview')).toBeVisible({ timeout: 60_000 });
  await page.evaluate(async () => { const { navigate } = await import('/src/hooks/useRoute.js'); navigate('gallery', { params: { slug: 'cnocby' } }); });
  const question = page.getByRole('button', { name: 'Discard', exact: true });
  await expect(question).toBeVisible({ timeout: 10_000 });
  await expect(page).toHaveURL(/\/forge/);
  await question.click();
  await stands(page, 'Cnocby');
});
