/**
 * e2e/broken-settlement-told.spec.js - WHEN A SETTLEMENT BREAKS, ITS OWNER IS TOLD, AND THE VISITOR SEES WHAT THEY ALWAYS SAW.
 *
 * Four things are broken on purpose on the client that forges on the server (playwright.config.js, :5175, which sends its crash reports to an address of
 * its own): a page of the dossier, a forge, an edit and the opening of a saved settlement. Each report is caught and read whole: one for each failure, this
 * settlement's seed, and nothing of what the maker wrote. The function's address is answered by the real handler but for the answer that is broken.
 */
import { test, expect } from '@playwright/test';
import { answerWithEngineFunction, loadEngineFunction } from './support/engineFunction.js';
import { standsOnCreate } from './support/savedOnCreate.js';

const URL_ = 'http://localhost:5175';
const ENGINE_URL = `${URL_}/functions/v1/engine-generate`;
const NAME = 'Marlow Quill';
const MAKER = {
  user: { id: 'mock-broken-told', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
/** What a report may hold, and no more (docs/chair/2026-12-25/reports/STATE.md holds each against the Privacy page). */
const FIELDS = ['browser', 'componentStack', 'forensics', 'kind', 'message', 'page', 'release', 'sessionId', 'stack', 'ua', 'url'];

test.use({ baseURL: URL_, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36', viewport: { width: 1440, height: 900 } });
test.beforeAll(async () => { await loadEngineFunction(); });

/** The page with its reports caught, and the engine answering but where `broken` says otherwise. @param {import('@playwright/test').Page} page */
async function ready(page) {
  /** @type {any[]} */ const reports = [];
  const engine = { broken: /** @type {null | ((body: any) => { status: number, json: any } | null)} */ (null) };
  // a beacon's body cannot be read here; the reporter's other road sends the same body
  await page.addInitScript((a) => {
    navigator.sendBeacon = () => false;
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ }
  }, MAKER);
  await page.route(`${URL_}/reported`, async (route) => { reports.push(route.request().postDataJSON()); await route.fulfill({ status: 200, json: { ok: true } }); });
  await page.route(ENGINE_URL, async (route) => {
    const said = engine.broken?.(route.request().postDataJSON());
    if (said) await route.fulfill({ status: said.status, json: said.json }); else await answerWithEngineFunction(route, {});
  });
  return { reports, engine };
}
const panel = (/** @type {import('@playwright/test').Page} */ page) => page.locator('[role="tabpanel"]');
async function forged(/** @type {import('@playwright/test').Page} */ page) {
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(panel(page)).toBeVisible({ timeout: 60_000 });
}
async function saved(/** @type {import('@playwright/test').Page} */ page) {
  await forged(page);
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page)).toBeVisible({ timeout: 30_000 });
  return page.evaluate(() => { const row = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0]; return { id: String(row.id), seed: row.settlement._seed, name: row.settlement.name }; });
}
async function openTab(/** @type {import('@playwright/test').Page} */ page, /** @type {string} */ group, /** @type {string} */ id) {
  const tab = page.locator(`#sf-tab-${id}`);
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  await tab.click();
}
function holdsNothingElse(/** @type {any} */ report, /** @type {string[]} */ names) {
  expect(Object.keys(report).filter((key) => !FIELDS.includes(key))).toEqual([]);
  expect(Object.keys(report.forensics).filter((key) => key !== 'seed')).toEqual([]);
  for (const name of names) expect(JSON.stringify(report)).not.toContain(name);
}

test('a page of a settlement breaks: which page, which settlement; the visitor reads the line that stands there', async ({ page }) => {
  test.setTimeout(180_000);
  const { reports } = await ready(page);
  await page.route(/\/new\/tabs\/DefenseTab/, (route) => route.fulfill({ contentType: 'text/javascript', body: `export default function DefenseTab() { throw new TypeError('${NAME} has no walls'); }` }));
  const { id, seed, name } = await saved(page);
  reports.length = 0; // about two births in a hundred are told of by the forge's own check (dossier.forge.doubt): the count begins after the birth
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  await openTab(page, 'Systems', 'defense');
  const line = page.getByRole('alert').filter({ hasText: 'Try again' });
  await expect(line).toBeVisible({ timeout: 15_000 });
  await page.screenshot({ path: test.info().outputPath('broken-page.png') });
  await expect.poll(() => reports.map((r) => r.kind)).toEqual(['dossier.page.defense']);
  expect(reports[0].forensics).toEqual({ seed });
  expect(reports[0]).toMatchObject({ page: '/settlements/:id', browser: 'chrome', url: `${URL_}/settlements/${encodeURIComponent(id)}` });
  expect(reports[0].message).toBe('TypeError: \u2026 no \u2026'); // "no" is one of the engines' own words; the name and what was said of it are not
  holdsNothingElse(reports[0], [NAME, name]);
  // another page of it opens as it did
  await openTab(page, 'Summary', 'overview');
  await expect(page.locator('#sf-panel-overview')).toBeVisible({ timeout: 15_000 });
});

test('a forge breaks on the server: told with the seed that was sent; the visitor reads what they always read', async ({ page }) => {
  test.setTimeout(120_000);
  const { reports, engine } = await ready(page);
  let seed = '';
  engine.broken = (body) => { seed = body.seed; return { status: 422, json: { error: 'generation_failed' } }; };
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.getByText('Not forged').first()).toBeVisible({ timeout: 30_000 });
  await expect.poll(() => reports.map((r) => r.kind)).toEqual(['dossier.forge.run']);
  expect(reports[0].forensics).toEqual({ seed });
  expect(reports[0].message).toContain('status_422');
  holdsNothingElse(reports[0], []);
});

test('an edit breaks on the server: told, and the page is free again with its line', async ({ page }) => {
  test.setTimeout(180_000);
  const { reports, engine } = await ready(page);
  const { id, seed, name } = await saved(page);
  reports.length = 0; // about two births in a hundred are told of by the forge's own check (dossier.forge.doubt): the count begins after the birth
  await page.goto(`/settlements/${encodeURIComponent(id)}`);
  await expect(panel(page)).toBeVisible({ timeout: 30_000 });
  await openTab(page, 'Summary', 'overview');
  engine.broken = (body) => (body?.op === 'townChange' ? { status: 422, json: { error: 'generation_failed' } } : null);
  await page.locator('aside.lk-dr').getByRole('button', { name: 'Change settlement', exact: true }).click();
  const place = page.locator('[data-town-page="place"]');
  await place.getByRole('button', { name: 'City', exact: true }).click();
  await expect(place.getByText('This was not changed. Try again.').first()).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('aside.lk-dr').getByRole('button', { name: 'Cancel', exact: true })).toBeEnabled();
  await expect.poll(() => [...new Set(reports.map((r) => r.kind))]).toEqual(['dossier.edit.change']);
  expect(reports).toHaveLength(1);
  expect(reports[0].forensics).toEqual({ seed });
  expect(reports[0].message).toContain('change-place');
  holdsNothingElse(reports[0], [name]);
});

test('a saved settlement that cannot be read is missing from the Library: told how many, why and which', async ({ page }) => {
  test.setTimeout(180_000);
  const { reports } = await ready(page);
  const { seed, name } = await saved(page);
  reports.length = 0; // about two births in a hundred are told of by the forge's own check (dossier.forge.doubt): the count begins after the birth
  await page.evaluate(() => {
    const rows = JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]');
    rows[0].versionHistory = 'broken';
    localStorage.setItem('dnd_settlement_saves', JSON.stringify(rows));
  });
  await page.goto('/settlements');
  await expect.poll(() => reports.map((r) => r.kind), { timeout: 30_000 }).toEqual(['dossier.library.turned_away']);
  expect(reports[0].forensics).toEqual({ seed });
  expect(reports[0].message).toContain('rows_1 | version_history_invalid');
  holdsNothingElse(reports[0], [name]);
});
