/**
 * EDITOR OUT 1, STAGE ONE (the owner's order of about 13:18 UTC on 2026-12-20, "Remove the old paid editor"; the chair's ruling of
 * 14:02 UTC): on the maker's saved town, for a maker on a paid tier and on a free one, at 1440, 820 and 390 px, on every tab of every
 * group, no control turns the old editor on and nothing of its stack is drawn, even with the store's bit set by force; a town marked
 * canon offers no "Apply an event" and no "Apply your first event". Today's Edit mode is not this editor and is not read here.
 * The mounted page's own case is `tests/components/editorOut.test.jsx` (with its plant).
 */
import { test, expect } from '@playwright/test';
import { AUTH } from './support/pageProof.js';
import { standsOnCreate } from './support/savedOnCreate.js';

/** What only the old editor drew: its switch's words, its stack's words, its pages. */
const SWITCH_WORDS = [/^Stop editing$/, /^Full editor$/, /^Edit dossier$/i, /^Apply (your first|an) event$/];
const STACK_WORDS = [/Link a Neighbouring Settlement/, /^Edit Names$/, /Neighbour network/i, /Narrative Chronicles/, /Make Changes/i];

async function savedPage(page, who, viewport) {
  await page.setViewportSize(viewport);
  await page.addInitScript((a) => { try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ } }, AUTH[who]);
  await page.goto('/create');
  await page.getByRole('button', { name: /^Forge a town/ }).click();
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible()) await more.locator('summary').click();
  await page.locator('.lk-dr__verbs--draft').filter({ visible: true }).getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });
  const id = await page.evaluate(() => (JSON.parse(localStorage.getItem('dnd_settlement_saves') || '[]')[0] || {}).id);
  expect(id, 'positive control: the town was saved').toBeTruthy();
  await page.goto(`/settlements/${encodeURIComponent(String(id))}`);
  await expect(page.locator('.lk-db')).toBeVisible({ timeout: 15_000 });
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 15_000 });
}

/** Opens the docked row's menu where the box stands as a row, so its lines are drawn. */
async function openActions(page) {
  const more = page.locator('.lk-dr-row__more[data-part="actions"]');
  if (await more.isVisible() && !(await more.evaluate((d) => d.open))) await more.locator('summary').click();
}

/** Nothing of the old editor on the page as it stands: its switch's words, its stack's words, its pages. */
async function noneOfTheEditor(page, where) {
  await openActions(page);
  for (const words of SWITCH_WORDS) await expect(page.getByRole('button', { name: words }), `${where}: ${words}`).toHaveCount(0);
  for (const words of STACK_WORDS) await expect(page.getByText(words), `${where}: ${words}`).toHaveCount(0);
  await expect(page.locator('#event-composer'), `${where}: the composer`).toHaveCount(0);
}

for (const who of ['paid', 'free']) {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 820, height: 1180 }, { width: 390, height: 844 }]) {
    test(`a ${who} maker at ${viewport.width}: every tab draws nothing of the old editor, the store's bit set by force; a canon town offers no event`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name === 'mobile-safari', 'the widths are set by the case itself');
      test.setTimeout(240_000);
      await savedPage(page, who, viewport);
      await noneOfTheEditor(page, 'read, before the bit');
      await page.evaluate(() => window.__store.getState().setEditMode(true));
      await expect.poll(() => page.evaluate(() => window.__store.getState().editMode), 'positive control: the bit is set by force').toBe(true);
      const groups = await page.locator('[role="tablist"][aria-label="Dossier sections"] [role="tab"]').evaluateAll((els) => els.map((e) => e.id));
      let walked = 0;
      for (const gid of groups.length ? groups : [null]) {
        if (gid && await page.locator(`#${gid}`).isVisible()) await page.locator(`#${gid}`).click();
        const tabs = await page.locator('[role="tablist"][aria-label="Dossier pages"] [role="tab"]').evaluateAll((els) => els.map((e) => e.id));
        for (const tid of tabs) {
          const tab = page.locator(`#${tid}`);
          if (!(await tab.isVisible())) continue;
          await tab.click();
          await expect(tab).toHaveAttribute('aria-selected', 'true');
          await noneOfTheEditor(page, `${gid}/${tid}`);
          walked += 1;
        }
      }
      expect(walked, 'positive control: tabs were walked').toBeGreaterThan(0);
      // A TOWN MARKED CANON: the bookmark's first rung entered the old editor; it is drawn no more.
      await page.evaluate(() => window.__store.setState({ phase: 'canon' }));
      await expect.poll(() => page.evaluate(() => window.__store.getState().phase), 'positive control: the town reads canon').toBe('canon');
      await noneOfTheEditor(page, 'canon');
    });
  }
}
