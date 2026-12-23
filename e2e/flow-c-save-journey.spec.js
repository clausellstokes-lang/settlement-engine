/**
 * e2e/flow-c-save-journey.spec.js — Tier 3.7 Flow C (F37).
 *
 * POSITIVE save path — the money-adjacent journey that Flow A only asserted
 * negatively (anon sees no Save button). Here a SIGNED-IN free-tier user:
 *   1. Lands on /create → the "Welcome back" instant-generator hero.
 *   2. Generates a real settlement by driving the wizard UI (size + Generate).
 *   3. Clicks "Save to Library" → savesService.save persists it.
 *   4. Opens /settlements and sees the saved settlement by name.
 *   5. Reloads and still sees it (persistence).
 *   6. Deep-links to /settlements/:id and the detail view renders the dossier.
 *
 * Mode: the e2e dev server boots with VITE_E2E_LOCAL_DATA=true, so
 * `isConfigured` is false — auth resolves from the `settlement_mock_auth`
 * localStorage key (auth.js mockGetSession) and saves round-trip through
 * localStorage `dnd_settlement_saves` (saves.js localList/localSaveEntry).
 * This is the same seam regional-causality.spec.js relies on. We seed ONLY
 * the mock-auth key (no localStorage.clear) so the runtime save survives the
 * in-test reload; the Playwright context is fresh per test, so start-state is
 * already clean.
 */

import { test, expect } from '@playwright/test';
import { purchasesOpen } from '../src/lib/launchGate.js';

// RE-AIMED TO THE SWITCH (CURES BROWSER 3), as e2e/box-action-lines.spec.js reads it: on a maker's page what cannot be used yet is
// hidden (CURES LOOK 4, unit (k); src/components/organic/DossierRail.jsx `hideNotYetUsable`): a free account's "Export dossier" is
// not drawn while exports are closed to it (src/lib/exportLaunchGate.js `exportsOpenFor`: staff, or `purchasesOpen()`).
const PURCHASES_OPEN = purchasesOpen({ VITE_PURCHASES_OPEN: process.env.VITE_PURCHASES_OPEN });

// A signed-in free-tier session. tier:'free' → canSave() true (maxSaves 3),
// so the wizard renders the real "Save to Library" action (not the anon
// "Save this town. Free account" signup door).
const MOCK_FREE_AUTH = {
  user: { id: 'mock-free-e2e', email: 'wanderer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  tier: 'free',
  role: 'user',
  displayName: 'Wanderer',
  isFounder: false,
  needsVerification: false,
  emailNotifications: true,
};

const SAVES_KEY = 'dnd_settlement_saves';

function hero(page) {
  // The hero is "Forge a settlement" for a visitor and a signed-in person alike (HomeHero.jsx).
  return page.locator('section[aria-label="Forge a settlement"]').first();
}

function sizeButton(scope, label) {
  return scope.locator(`button[data-settlement-size="${label.toLowerCase()}"]`);
}

function primaryCta(scope) {
  // Signed-in CTA reads "Generate a {size}"; anon reads "Forge a…"/"Begin…".
  return scope.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first();
}

function dossierMeta(page) {
  return page
    .locator('main')
    .getByText(/\b(thorpe?|hamlet|village|town|city|capital|metropolis)\b\s*·\s*(pop\.?|population)\s*\d/i) // the bar's line since CURES LOOK 3, (27) w12: \"Town · population 344\"
    .first();
}

async function waitForDossier(page) {
  await page.keyboard.press('Escape').catch(() => {});
  await expect(dossierMeta(page)).toBeVisible({ timeout: 30_000 });
  await expect(page.getByText('Loading settlement view...')).toHaveCount(0, { timeout: 30_000 });
}

test.describe('Tier 3.7 Flow C — signed-in save journey', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    // Timing + client-side generation are desktop-shaped; skip the mobile
    // project (which exists for the pointer-target spec) to keep CI lean.
    test.skip(testInfo.project.name === 'mobile-safari', 'desktop-only journey');

    // The suite's 30s default is not an honest budget for THIS journey, and no
    // assertion below is relaxed to fit it. This is the heaviest test in the
    // suite by construction: a full client-side world generation plus FOUR
    // dev-server page loads (/create, /settlements, a reload, /settlements/:id),
    // each of which re-walks a ~780 module on-demand transform graph. Measured
    // at a5876c0ea: 18.7s alone on an idle box, 20.1s to 27.8s across three
    // whole-suite runs at the capped 2 workers. Against a 30s cap that is a
    // 2.2s margin in the worst observed run, which is how this spec came to
    // red. Every locator, wait and expectation is unchanged; only the envelope
    // the journey runs inside is sized to what it was measured to cost.
    test.setTimeout(60_000);

    // Seed ONLY the mock-auth key. Deliberately no localStorage.clear(): the
    // save we write at runtime must survive the reload assertion, and the
    // init script re-runs on every navigation/reload.
    await page.addInitScript((auth) => {
      try { localStorage.setItem('settlement_mock_auth', JSON.stringify(auth)); } catch { /* private mode */ }
    }, MOCK_FREE_AUTH);
  });

  test('generate → Save to Library → appears in Settlements, survives reload, reopens', async ({ page }) => {
    await page.goto('/create');

    // 1. Drive the real hero UI to generate a settlement.
    const h = hero(page);
    await expect(h).toBeVisible({ timeout: 10_000 });
    await sizeButton(h, 'Village').click();
    await primaryCta(h).click();
    await waitForDossier(page);

    // 2. The signed-in free user sees the real save action (canSave true).
    // THE SAVE STANDS AMONG THE BOOKMARKS' ACTIONS (DRAFT ACTIONS 1, T-35 point 2 (c)): in the box, or under the docked row's
    // "Actions" where the box does not stand.
    await expect(page.locator('.lk-dr__verbs--draft')).toHaveCount(1, { timeout: 15_000 });
    if (await page.locator('.lk-dr-row__more').isVisible()) await page.locator('.lk-dr-row__more > summary').click();
    const saveBtn = page.locator('.lk-dr__verbs--draft').getByRole('button', { name: /^Save to Library$/ });
    await expect(saveBtn).toBeVisible({ timeout: 15_000 });
    await saveBtn.click();

    // 3. Save confirmed in-UI (button flips to the "✓ Saved" state).
    await expect(page.getByRole('button', { name: /Saved to Library/ })).toBeVisible({ timeout: 10_000 });

    // 4. The save landed in localStorage (the local savesService backend).
    const saved = await page.evaluate((key) => {
      const arr = JSON.parse(localStorage.getItem(key) || '[]');
      return arr[0] ? { id: String(arr[0].id), name: arr[0].name } : null;
    }, SAVES_KEY);
    expect(saved, 'settlement was not persisted to dnd_settlement_saves').not.toBeNull();
    expect(saved.name, 'saved settlement has no name').toBeTruthy();

    // 5. It appears by name in the Settlements panel.
    await page.goto('/settlements');
    await expect(page.getByText(saved.name, { exact: false }).first()).toBeVisible({ timeout: 15_000 });

    // 6. A full reload still shows it (persistence — the save is not wiped).
    await page.reload();
    await expect(page.getByText(saved.name, { exact: false }).first()).toBeVisible({ timeout: 15_000 });

    // 7. The saved settlement can be reopened: deep-link to its detail view,
    //    which renders the dossier chrome (name heading + Export action).
    await page.goto(`/settlements/${encodeURIComponent(saved.id)}`);
    await expect(page.getByText(saved.name, { exact: false }).first()).toBeVisible({ timeout: 15_000 });
    if (PURCHASES_OPEN) {
      await expect(page.getByRole('button', { name: /Export dossier|Building PDF/i })).toBeVisible({ timeout: 15_000 });
    } else {
      // closed: the saved page's actions are drawn (positive control), its export is not
      await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act').first()).toBeVisible({ timeout: 15_000 });
      await expect(page.getByRole('button', { name: /Export dossier|Building PDF/i })).toHaveCount(0);
    }
    // the saved page's way back is the site's own "Library" (the bar draws none since the owner's words of 2026-12-15, X-2 point 3 (a))
    await expect(page.locator('.lk-db')).toBeVisible();
    await expect(page.locator('header, nav').getByRole('button', { name: 'Library', exact: true }).filter({ visible: true }).first()).toBeVisible();
  });
});
