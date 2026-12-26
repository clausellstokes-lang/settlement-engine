/**
 * BACK GOES BACK ONE SCREEN (the owner's order of 2026-12-23: "when switching pages in a dossier tab or screen or in any of the
 * compendium pages or other similar pages, the back button (on a window or command control etc) goes back one screen not to the
 * whole previous url"). At a desk and on a phone: a dossier's tabs, the Compendium's pages, notes not saved, the page a quill
 * opens, the page that adds an institution, a made draft, and the form's two modes. Another reader: tests/ui/dossierBackOneScreen.test.jsx.
 */
import { test, expect } from '@playwright/test';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-back', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const DESK = { width: 1440, height: 900 };
const PHONE = { width: 390, height: 844 };

test.setTimeout(240_000);
const signIn = (page, viewport) => page.setViewportSize(viewport).then(() => page.addInitScript((a) => {
  try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ }
}, MAKER));
const panel = (page, id) => expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 30_000 });
const group = (page, name) => page.getByRole('tab', { name, exact: true }).first().click();
const tab = async (page, id) => { await page.locator(`#sf-tab-${id}`).click(); await panel(page, id); };
const history = (page, n) => page.evaluate((by) => window.history.go(by), n);

async function forge(page) {
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await panel(page, 'overview');
}
/** Forges a town, keeps it, and opens it from the Library's own page, so that one page stands behind it. */
async function savedTown(page) {
  await forge(page);
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 30_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto('/compendium');
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await panel(page, 'overview');
  return `/settlements/${encodeURIComponent(String(id))}`;
}
const at = (page, path) => expect.poll(() => new URL(page.url()).pathname).toBe(path);

for (const [name, viewport] of [['a desk', DESK], ['a phone', PHONE]]) {
  test(`${name}: a dossier's Summary, World, Power, then Back, Back, Forward; a reload; the page before it`, async ({ page }) => {
    await signIn(page, viewport);
    const town = await savedTown(page);
    await group(page, 'World');
    await panel(page, 'npcs');
    await group(page, 'Systems');
    await panel(page, 'institutions');
    await tab(page, 'power');
    await history(page, -1); await panel(page, 'institutions');
    await history(page, -1); await panel(page, 'npcs');
    await history(page, 1); await panel(page, 'institutions');
    await at(page, town);
    await history(page, 1); await panel(page, 'power');
    await page.reload();
    await panel(page, 'power');
    await history(page, -3); await panel(page, 'overview');
    await history(page, -1); await at(page, '/compendium');
    await history(page, 1); await panel(page, 'overview');
  });

  test(`${name}: the Compendium's front page, its A-Z index, an entry, then Back twice`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/compendium');
    const where = () => { const u = new URL(page.url()); return u.pathname + u.hash; };
    const section = '/compendium/a-z';
    await page.locator(`main a[href="${section}"]`).filter({ visible: true }).first().click();
    await expect.poll(where).toBe(section);
    const heading = await page.locator('h1').first().innerText();
    const entry = '/compendium/institutions#inst-academy-of-magic';
    await page.locator(`main a[href="${entry}"]`).first().click();
    await expect.poll(where).toBe(entry);
    await history(page, -1);
    await expect.poll(where).toBe(section);
    await expect(page.locator('h1').first()).toHaveText(heading);
    await history(page, -1);
    await at(page, '/compendium');
    await expect(page.locator('h1').first()).toHaveText('Compendium');
  });

  test(`${name}: notes not saved: Back walks the tabs with the words kept, asks where it would leave, and "Discard changes" leaves`, async ({ page }) => {
    await signIn(page, viewport);
    const town = await savedTown(page);
    await group(page, 'GM’s Tab');
    await tab(page, 'dm_notes');
    const words = page.locator('#sf-panel-dm_notes textarea').first();
    await words.fill('the reeve owes money');
    await group(page, 'World');
    await panel(page, 'npcs');
    await history(page, -1);
    await panel(page, 'dm_notes');
    await expect(words).toHaveValue('the reeve owes money');
    const question = page.getByText('Leave these notes?');
    for (let i = 0; i < 4 && !(await question.isVisible()); i += 1) { await history(page, -1); await page.waitForTimeout(700); }
    await expect(question).toHaveCount(1);
    await at(page, town);
    await page.getByRole('button', { name: 'Keep editing' }).click();
    await expect(words).toHaveValue('the reeve owes money');
    await history(page, -1);
    await expect(question).toBeVisible();
    await page.getByRole('button', { name: 'Discard changes' }).click();
    await at(page, '/compendium');
  });

  test(`${name}: a made draft: Back walks its tabs, Forward puts them back; from its first, Back stands on the forge page and the draft is gone`, async ({ page }) => {
    await signIn(page, viewport);
    await page.goto('/compendium');
    await forge(page);
    await group(page, 'World');
    await panel(page, 'npcs');
    await group(page, 'Systems');
    await panel(page, 'institutions');
    await history(page, -1); await panel(page, 'npcs');
    await history(page, -1); await panel(page, 'overview');
    await history(page, 2); await panel(page, 'institutions');
    // set to the owner's order of 2026-12-25 (e2e/leaving-create.spec.js holds the whole of it)
    await history(page, -3);
    await expect(page.locator('[role="tabpanel"]')).toHaveCount(0);
    await expect(page.getByRole('button', { name: /^Forge a town/ })).toBeVisible();
    await at(page, '/forge');
    await history(page, -1);
    await at(page, '/compendium');
  });
}

test('a desk: the page a quill opens: Back returns to the Power tab, then to the tab before it; with a changed field it asks', async ({ page }) => {
  await signIn(page, DESK);
  await savedTown(page);
  await group(page, 'World');
  await panel(page, 'npcs');
  await group(page, 'Systems');
  await tab(page, 'power');
  // the first quill that opens a part's own page (another opens the powers' page)
  const quills = page.locator('.ek-mark--quill').filter({ visible: true });
  const editing = page.locator('.ek-page').filter({ has: page.locator('.ek-field__words') });
  await expect(quills.first()).toBeVisible();
  let which = -1;
  for (let i = 0; i < await quills.count() && which < 0; i += 1) {
    await quills.nth(i).click();
    await expect(page.locator('.ek-page')).toBeVisible();
    if (await editing.count()) which = i;
    await history(page, -1);
    await panel(page, 'power');
  }
  expect(which, 'positive control: a quill opens a part\'s page').toBeGreaterThan(-1);
  await quills.nth(which).click();
  await editing.locator('.ek-field__words').first().click();
  await page.keyboard.type('Now ');
  await history(page, -1);
  await expect(page.getByText('Leave this page?')).toHaveCount(1);
  await expect(editing).toBeVisible();
  await page.getByRole('button', { name: 'Discard changes' }).first().click();
  await panel(page, 'power');
  await history(page, -1); await panel(page, 'institutions');
  await history(page, -1); await panel(page, 'npcs');
});

test('a desk: the page that adds an institution: Back closes it; with a choice not saved it asks once', async ({ page }) => {
  await signIn(page, DESK);
  await savedTown(page);
  await group(page, 'Systems');
  await panel(page, 'institutions');
  const change = page.locator('[data-town-add]').filter({ visible: true }).first();
  const adding = page.locator('[data-town-page="institution"]');
  await change.click();
  await expect(adding).toBeVisible();
  await history(page, -1);
  await expect(adding).toHaveCount(0);
  await panel(page, 'institutions');
  await history(page, 1);
  await expect(adding).toBeVisible();
  await adding.locator('.tp-list button[aria-pressed="false"]').last().click();
  await expect(page.locator('aside.lk-dr').getByRole('button', { name: 'Save', exact: true })).toBeEnabled({ timeout: 30_000 });
  await history(page, -1);
  await expect(page.getByText('Leave this page?')).toHaveCount(1);
  await expect(adding).toBeVisible();
  await page.getByRole('button', { name: /^Discard/ }).first().click();
  await expect(adding).toHaveCount(0);
  await panel(page, 'institutions');
  await history(page, -1); await panel(page, 'overview');
});

test('a desk: Forge\'s first screen and the Builder mode form: Back returns to the first screen, Forward to the form; the bar\'s Forge on a draft leaves no tabs behind', async ({ page }) => {
  await signIn(page, DESK);
  await page.goto('/compendium');
  await page.goto('/create');
  await page.getByRole('button', { name: 'Builder mode' }).click();
  const form = page.locator('[data-create-form]');
  await expect(form).toBeVisible();
  await history(page, -1);
  await expect(form).toHaveCount(0);
  await history(page, 1);
  await expect(form).toBeVisible();
  await page.getByRole('button', { name: 'Forge a settlement', exact: true }).last().click();
  await panel(page, 'overview');
  await group(page, 'World');
  await panel(page, 'npcs');
  await page.getByRole('navigation').getByText('Forge', { exact: true }).first().click();
  await page.getByRole('button', { name: 'Discard', exact: true }).click();
  await expect(page.locator('[role="tabpanel"]')).toHaveCount(0);
  await expect(form).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.history.state?.screens?.create?.n)).toBe(0);
  await history(page, -1);
  await at(page, '/compendium');
});
