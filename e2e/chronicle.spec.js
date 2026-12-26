/**
 * THE CHRONICLE HOLDS EVERY DIFFERENCE THE DOSSIER SHOWS (CHRONICLE 2). A maker makes five changes on the site itself: an institution removed, a crisis
 * added, a person's flaw and hook in one Save, "Change settlement" to another size, and an earlier state restored. Before and after each, every page of the
 * dossier is read off the screen; every text that went or came must stand on the Chronicle's own page, after "Show", with the change that made it. A
 * bare count may be missing, and nothing else.
 */
import { test, expect } from '@playwright/test';
import { bare, EXPLAINS, missingFrom, withLabels } from '../tests/helpers/textsBeyond.js';
import { settle } from './support/pageProof.js';
import { keepVersions } from './support/versionsKept.js';
import { standsOnCreate } from './support/savedOnCreate.js';

const MAKER = {
  user: { id: 'mock-chronicle', email: 'cartographer@example.test', user_metadata: {} }, session: { access_token: 'mock-token' },
  tier: 'premium', role: 'user', displayName: 'Cartographer', isFounder: false, needsVerification: false, emailNotifications: true,
};
const GROUPS = ['Summary', 'Systems', 'World'];
const rail = (page, name) => page.locator('aside.lk-dr').getByRole('button', { name, exact: true });

/** Every text a page prints, piece by piece as the browser holds it. Runs in the page. `explains`: the lines that say nothing of the settlement. */
function textsOf(panel, explains) {
  const out = [];
  const seen = document.createTreeWalker(panel, NodeFilter.SHOW_TEXT);
  while (seen.nextNode()) {
    const over = seen.currentNode.parentElement;
    if (over.closest(`svg, style, script, .ek-marks, .ek-room, .sr-only, .lk-visually-hidden, .lk-verbline, .lk-verb, .lk-verb__hint, .lk-ledger-filters, .lk-ledger-filter, .lk-timeline, [hidden], ${explains}`)) continue;
    const words = seen.currentNode.textContent.replace(/\s+/g, ' ').trim();
    // the Crisis page of a settlement without a crisis stands there for its plus mark alone
    if (!words || words === 'No crisis at present.') continue;
    // in a heading the number in brackets is a bare count, and so are its rows counted by their state ("1 scarce, 2 stopped")
    const said = over.closest('h1, h2, h3, h4, h5, summary, button')
      ? words.replace(/\s*\(\d[^()]*\)$|^\d+ (?:active|trade dependent|short|curtailed|scarce|stopped)(?:, \d+ (?:active|trade dependent|short|curtailed|scarce|stopped))*$/, '') : words;
    if (said) out.push(said);
  }
  return out;
}

async function openTab(page, group, name) {
  await page.getByRole('tab', { name: group, exact: true }).click();
  const tab = page.locator(name.startsWith('#') ? name : `#sf-tab-${name}`);
  await tab.click();
  const id = String(await tab.getAttribute('id')).replace('sf-tab-', '');
  await expect(page.locator(`#sf-panel-${id}`)).toBeVisible({ timeout: 15_000 });
  return page.locator(`#sf-panel-${id}`);
}

/** The whole dossier read off the screen. @returns {Promise<Map<string, string[]>>} */
async function dossierRead(page) {
  const out = new Map();
  for (const group of GROUPS) {
    await page.getByRole('tab', { name: group, exact: true }).click();
    const own = await page.locator('[id^="sf-tab-"]').evaluateAll((tabs) => tabs.filter((t) => t.getBoundingClientRect().width > 0).map((t) => t.id));
    for (const id of own) {
      if (out.has(id)) continue;
      const panel = await openTab(page, group, `#${id}`);
      await settle(page);
      out.set(id, await panel.evaluate(textsOf, EXPLAINS));
    }
  }
  return out;
}

/** The Chronicle's page with every change opened. */
async function chronicle(page) {
  const panel = await openTab(page, 'GM’s Tab', 'chronicle');
  await expect(panel.locator('.lk-changes-page')).toBeVisible({ timeout: 15_000 });
  await expect(panel.locator('.lk-changes-days')).toHaveAttribute('aria-busy', 'false', { timeout: 15_000 });
  return panel;
}
/** The newest change, once it is read whole: its sentence, and every text beneath it as it was and as it is. */
async function newest(page, sentence) {
  const panel = await chronicle(page);
  const line = panel.locator('.lk-changes-line').first();
  await expect(line.locator('.lk-changes-words')).toHaveText(sentence, { timeout: 30_000 });
  // read whole, a change that did no more than its own lines say has nothing to open
  await expect(line.getByRole('status')).toHaveCount(0, { timeout: 30_000 });
  const show = line.getByRole('button', { name: 'Show' });
  if (await show.count()) {
    await show.click();
    await expect(line.locator('.lk-changes-more')).toBeVisible({ timeout: 15_000 });
  }
  return withLabels([await line.locator('.lk-changes-words').innerText(), ...(await line.locator('h4, p').allTextContents())]).map(bare).join(' \u0001 ');
}

async function saved(page, open) {
  await expect(rail(page, 'Save')).toBeEnabled({ timeout: 60_000 });
  await rail(page, 'Save').click();
  await expect(open).toHaveCount(0, { timeout: 30_000 });
}

test('five changes, and every text that differs stands with the change that made it', async ({ page }) => {
  test.setTimeout(420_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, MAKER);
  await keepVersions(page);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 60_000 });
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 30_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 30_000 });

  const versions = await openTab(page, 'GM’s Tab', 'versions');
  await rail(page, 'Take a snapshot').click();
  await expect(versions.locator('[data-version="hand"]')).toHaveCount(1, { timeout: 15_000 });

  // what the people say comes with a module of its own: it stands before the first reading, or the second would find it new
  const people = await openTab(page, 'World', 'npcs');
  await expect(people.getByTestId('card-roots').first()).toBeVisible({ timeout: 60_000 });
  let before = await dossierRead(page);
  /** One change held against the pages. */
  const held = async (what, sentence, press) => {
    await press();
    const now = await dossierRead(page);
    const told = await newest(page, sentence);
    expect(missingFrom(before, now, () => told), `${what}: what differs on the pages and does not stand with it`).toEqual([]);
    before = now;
  };
  const adding = async (group, tab, kind) => {
    await openTab(page, group, tab);
    await page.locator(`[data-town-add="${kind}"]`).filter({ visible: true }).first().click();
    const open = page.locator(`[data-town-page="${kind}"]`);
    await expect(open).toBeVisible({ timeout: 15_000 });
    return open;
  };

  await held('an institution removed', /^Removed /, async () => {
    const open = await adding('Systems', 'institutions', 'institution');
    await open.locator('[data-town-choice][aria-pressed="true"]').last().click();
    await saved(page, open);
  });
  await held('a crisis added', /^Added /, async () => {
    const open = await adding('Summary', 'crisis', 'crisis');
    await open.locator('[data-town-choice][aria-pressed="false"]:not([data-town-red])').first().click();
    await saved(page, open);
  });
  await held('a person\'s flaw and hook in one press', /^Changed /, async () => {
    const people = await openTab(page, 'World', 'npcs');
    await people.getByRole('button', { name: /^Edit / }).first().click();
    const open = page.locator('[data-town-page="person"]');
    await expect(open.locator('#tp-person-flaw-line')).toBeVisible({ timeout: 30_000 });
    await open.locator('#tp-person-flaw-line').fill('counts every coin twice');
    await open.locator('#tp-person-flaw-line').blur();
    await open.locator('#tp-person-hook-line').fill('Pays well for a key that opens nothing.');
    await open.locator('#tp-person-hook-line').blur();
    await saved(page, open);
  });
  await held('another size', /^Changed the size from Town to City and the population from /, async () => {
    await openTab(page, 'Summary', 'overview');
    await rail(page, 'Change settlement').click();
    const open = page.locator('[data-town-page="place"]');
    // RE-AIMED (the owner's row of six sizes): old, the size followed the number typed; new, the size is pressed and the number stays inside it
    await open.getByRole('button', { name: 'City', exact: true }).click();
    await open.getByRole('spinbutton', { name: 'Population' }).fill('9000');
    await expect(open.locator('[data-town-now="Size"]')).toContainText('now City', { timeout: 60_000 });
    await saved(page, open);
  });
  await held('an earlier state restored', /^Restored /, async () => {
    await openTab(page, 'GM’s Tab', 'versions');
    await rail(page, 'Preview').click();
    await expect(page.locator('[data-version-preview]')).toBeVisible({ timeout: 15_000 });
    await rail(page, 'Restore').click();
    await expect(page.locator('[data-version-preview]')).toHaveCount(0, { timeout: 30_000 });
    await expect(page.locator('[role="tabpanel"]').first()).toBeVisible({ timeout: 15_000 });
  });
  const lines = (await chronicle(page)).locator('.lk-changes-line .lk-changes-words');
  const said = await lines.allInnerTexts();
  expect(said.slice(0, 5).map((s) => s.split(' ')[0]), 'the newest first, each once').toEqual(['Restored', 'Changed', 'Changed', 'Added', 'Removed']);
  expect(said.at(-1)).toMatch(/^Created the settlement/);
});
