/**
 * WHAT A MAKER ADDS IS THERE AFTER A RELOAD (EDIT SERVICE, 2026-12-23). The site is released with the forge on the server, so a change that
 * works a settlement over is worked there (playwright.config.js runs every dev server so). A visitor with an account adds an institution,
 * a crisis and a trade good, each on its own page with its own Save, and finds all three in the settlement after a reload; each was
 * asked of the server, and each was in the record it answered.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-changes-kept', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'free', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
/** The group of tabs, the tab, and the page it opens. */
const PAGES = [['Systems', 'institutions', 'institution'], ['Summary', 'crisis', 'crisis'], ['Systems', 'economics', 'trade']];

async function openAdding(page, [group, tabId, kind]) {
  const tab = page.locator(`#sf-tab-${tabId}`);
  if (!(await tab.isVisible())) await page.getByRole('tab', { name: new RegExp(`^${group}`) }).first().click();
  await tab.click();
  await expect(page.locator(`#sf-panel-${tabId}`)).toBeVisible({ timeout: 15_000 });
  await page.locator(`[data-town-add="${kind}"]`).filter({ visible: true }).first().click();
  const adding = page.locator(`[data-town-page="${kind}"]`);
  await expect(adding).toBeVisible({ timeout: 15_000 });
  return adding;
}
/** An export of what the settlement imports stays out of its exports, and its name says so in red: where no export fits, an import is added. */
const imports = (adding) => adding.locator('.tp-sizes button', { hasText: /^Imports$/ }).click();
const nameOf = (adding, id) => adding.locator(`[data-town-choice=${JSON.stringify(id)}]`);

test('an institution, a crisis and a trade good are added, saved, and stand after a reload', async ({ page }) => {
  test.setTimeout(240_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  /** @type {string[]} */
  const asked = [];
  page.on('response', (res) => {
    if (!res.url().includes('/engine-generate')) return;
    const body = res.request().postDataJSON();
    if (body?.op === 'townChange') asked.push(`${body.change.kind} ${res.status()}`);
  });
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 30_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });

  /** @type {Record<string, string>} */
  const added = {};
  for (const at of PAGES) {
    const adding = await openAdding(page, at);
    const free = adding.locator('[data-town-choice][aria-pressed="false"]');
    const fitting = adding.locator('[data-town-choice][aria-pressed="false"]:not([data-town-red])');
    if (at[2] === 'trade' && !(await fitting.count())) await imports(adding);
    const chosen = (await fitting.count() ? fitting : free).first();
    added[at[2]] = String(await chosen.getAttribute('data-town-choice'));
    await chosen.click();
    const save = page.locator('aside.lk-dr').getByRole('button', { name: 'Save', exact: true });
    await expect(save, `${at[2]}: worked`).toBeEnabled({ timeout: 60_000 });
    await expect(adding.locator('[data-town-refusal]')).toHaveCount(0);
    await expect(nameOf(adding, added[at[2]])).toHaveAttribute('aria-pressed', 'true');
    await save.click();
    await expect(adding, `${at[2]}: saved`).toHaveCount(0, { timeout: 30_000 });
  }
  const [side, good] = added.trade.split(/:(.*)/);
  expect([...new Set(asked)].sort(), 'each was worked by the server').toEqual(['add-crisis 200', 'add-institution 200', `add-${side} 200`].sort());

  await page.reload();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });
  for (const at of PAGES) {
    const adding = await openAdding(page, at);
    if (at[2] === 'trade' && side === 'import') await imports(adding);
    await expect(nameOf(adding, added[at[2]]), `${at[2]}: the settlement has it`).toHaveAttribute('aria-pressed', 'true');
    await page.locator('aside.lk-dr').getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(adding).toHaveCount(0);
  }
  const record = await page.evaluate((saveId) => JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]').find((/** @type {any} */ s) => s.id === saveId).settlement, id);
  expect(record.institutions.map((/** @type {any} */ i) => i.name)).toContain(added.institution);
  expect(record.config.stressTypes).toContain(added.crisis);
  const { primaryExports, primaryImports } = record.economicState;
  expect((side === 'export' ? primaryExports : primaryImports).map((/** @type {any} */ g) => (typeof g === 'string' ? g : g.label))).toContain(good);
});
