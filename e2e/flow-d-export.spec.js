/**
 * e2e/flow-d-export.spec.js — Tier 3.7 Flow D (F37).
 *
 * EXPORT path — the single canonical PDF-export journey (Flow A's filename
 * historically claimed "...-export" but never asserted one; this spec owns it).
 *
 * A signed-in EXPORT-CAPABLE user generates a settlement, saves it, opens its
 * detail view, and exports a PDF via the ExportSheet variant picker. The export
 * is fully client-side (@react-pdf/renderer → Blob → anchor download in
 * utils/generateSettlementPDF.js), so no network stubs are needed beyond the
 * mock-auth seed. We assert a real browser download event fires with a `.pdf`
 * filename and a non-trivial byte size.
 *
 * ⛔ WHY THE MOCK IS NO LONGER FREE-TIER. This spec's original premise —
 * "export is a free-tier capability, TIER_GATE.free.export === true" — was
 * REVERSED by the owner ruling of 2026-07-13 ("only premium exports freely;
 * free pays $2.99 per dossier"). `TIER_GATE.free.export` is now `false`
 * (store/authSlice.js) and SettlementDetail.jsx routes the "Export dossier"
 * button through `resolveExportAccess`, so a free-tier click opens the
 * per-settlement purchase modal ("Unlock this settlement’s dossier PDF ·
 * $2.99") instead of the ExportSheet. The spec was matching that PAYWALL by
 * accident: `getByRole('dialog', { name: /Export/i })` matches the word
 * "exports" in the purchase title, so the dialog assertion passed and only the
 * variant-CTA assertion inside it failed. The download journey is unchanged for
 * an entitled user, so the spec follows the product and drives one. The free
 * tier's purchase rung is BuyThisDossier.jsx's own subject, not this spec's.
 *
 * ⛔ WHY THE DOWNLOAD JOURNEY IS NOW A STAFF SESSION (TIPFIX, 2026-11-03). The EXPORT-GATE
 * lane (X-53/X-54, the owner's rule of 2026-11-03: until launch the paid version is the
 * staff accounts' alone) wraps every export control outside the gallery in
 * LaunchGatedExport.jsx: in a closed build (launchGate.js :: purchasesOpen false) a
 * NON-STAFF account's click opens AvailableAtLaunchDialog.jsx and the control's own handler
 * never fires; a staff account (authSlice.js :: isElevated) keeps the real export. The
 * journey is therefore SPLIT, never deleted: the premium non-staff account asserts the new
 * truth (the launch dialog, OK closes it, no download), and the download journey runs under
 * a staff mock session (role 'admin', the same settlement_mock_auth seam), where exports are
 * open (exportLaunchGate.js :: exportsOpenFor).
 *
 * Mode: local (VITE_E2E_LOCAL_DATA=true) — same seam as Flow C.
 */

import { test, expect } from '@playwright/test';
import { waitForDossier } from './support/dossierHead.js';
import fs from 'node:fs';
import { showExportLine } from './support/exportLine.js';
import { purchasesOpen } from '../src/lib/launchGate.js';
import { standsOnCreate } from './support/savedOnCreate.js';

// RE-AIMED TO THE SWITCH (CURES BROWSER 3), as e2e/box-action-lines.spec.js reads it: on a maker's page what cannot be used yet is
// hidden, not shown with a hint (CURES LOOK 4, unit (k), the owner's word of 2026-12-16; src/components/organic/DossierRail.jsx
// `hideNotYetUsable`): a non-staff account's "Export dossier" is not drawn while exports are closed to it
// (src/lib/exportLaunchGate.js `exportsOpenFor`: staff, or `purchasesOpen()`). The dev servers take the runner's environment.
const PURCHASES_OPEN = purchasesOpen({ VITE_PURCHASES_OPEN: process.env.VITE_PURCHASES_OPEN });

const MOCK_EXPORT_AUTH = {
  user: { id: 'mock-premium-e2e', email: 'cartographer@example.test', user_metadata: {} },
  session: { access_token: 'mock-token' },
  // Cartographer: TIER_GATE.premium.export === true, so canExport() is true and
  // resolveExportAccess yields the export rung rather than the purchase rung.
  tier: 'premium',
  role: 'user',
  displayName: 'Cartographer',
  isFounder: false,
  needsVerification: false,
  emailNotifications: true,
};

// A staff account: STAFF_ROLES includes 'admin', so isElevated() is true and
// exportsOpenFor({ staff: true }) keeps the real export before launch.
const MOCK_STAFF_EXPORT_AUTH = {
  ...MOCK_EXPORT_AUTH,
  user: { id: 'mock-staff-e2e', email: 'staff-cartographer@example.test', user_metadata: {} },
  role: 'admin',
  displayName: 'Staff Cartographer',
};

const SAVES_KEY = 'dnd_settlement_saves';

// RE-AIMED (CURES BROWSER 3): Create's hero is labelled "Forge a settlement" (HomeHero.jsx), as
// e2e/flow-c-save-journey.spec.js and e2e/dossier-wheel.spec.js read it; no section of the page is named a generator.
function hero(page) {
  return page.locator('section[aria-label="Forge a settlement"]').first();
}
function sizeButton(scope, label) {
  return scope.locator(`button[data-settlement-size="${label.toLowerCase()}"]`);
}
function primaryCta(scope) {
  return scope.getByRole('button', { name: /Generate a|Forge a|Begin a settlement/i }).first();
}
function seedAuth(page, auth) {
  return page.addInitScript((a) => {
    try { localStorage.setItem('settlement_mock_auth', JSON.stringify(a)); } catch { /* private mode */ }
  }, auth);
}

/** Generate a village through the real hero, save it, open its detail view; returns the export button (`hidden`: the saved page
 * is reached and the button is returned unawaited, for a case that proves it is not drawn). */
async function savedDossierExportButton(page, { hidden = false } = {}) {
  await page.goto('/create');

  // Generate a complete settlement via the real hero (guarantees every field
  // the PDF layout expects is present).
  const h = hero(page);
  await expect(h).toBeVisible({ timeout: 10_000 });
  await sizeButton(h, 'Village').click();
  await primaryCta(h).click();
  await waitForDossier(page);

  // Save it so we can open its detail view (the export affordance lives in
  // SettlementDetail, not the generate output toolbar).
  await page.getByRole('button', { name: /^Save to Library$/ }).click();
  await expect(standsOnCreate(page), 'saved: its own page stands on Create').toBeVisible({ timeout: 10_000 });

  const savedId = await page.evaluate((key) => {
    const arr = JSON.parse(localStorage.getItem(key) || '[]');
    return arr[0] ? String(arr[0].id) : null;
  }, SAVES_KEY);
  expect(savedId, 'save id not found').toBeTruthy();

  await page.goto(`/settlements/${encodeURIComponent(savedId)}`);
  const openExport = page.getByRole('button', { name: /Export dossier|Building PDF/i });
  if (hidden) {
    // positive control: the saved page and its box's actions are drawn
    await expect(page.locator('aside.lk-dr .lk-dr__actions .lk-act').first()).toBeVisible({ timeout: 30_000 });
    return openExport;
  }
  await expect(openExport).toBeVisible({ timeout: 15_000 });
  return openExport;
}

test.describe('Tier 3.7 Flow D — PDF export journey', () => {
  test.beforeEach(async ({ page: _page }, testInfo) => {
    test.skip(testInfo.project.name === 'mobile-safari', 'desktop-only journey');
  });

  // RE-AIMED 2026-12-25 (the owner: "the export dossier needs to be hidden from all bookmarks"): the staff see none either.
  for (const [who, auth] of [['a premium non-staff account', MOCK_EXPORT_AUTH], ['a staff account', MOCK_STAFF_EXPORT_AUTH]]) test(`before launch, ${who} finds no export on its saved page and no download starts; at launch it stands there`, async ({ page }) => {
    test.setTimeout(90_000);
    await seedAuth(page, auth);
    const downloads = [];
    page.on('download', (d) => downloads.push(d));

    if (!PURCHASES_OPEN) {
      // CLOSED: the export is hidden on the maker's page (unit (k)), so nothing can start a download
      const openExport = await savedDossierExportButton(page, { hidden: true });
      await expect(openExport, 'before launch the export is not drawn').toHaveCount(0);
      await expect(page.getByRole('region', { name: 'Export dossier', exact: true })).toHaveCount(0);
      await page.waitForTimeout(1_500);
      expect(downloads.length, 'no download starts before launch').toBe(0);
      return;
    }
    const openExport = await savedDossierExportButton(page);
    if (auth.role === 'admin') return; // the staff's journey behind it is the next case
    await openExport.click();

    // RE-AIMED (POP-UPS 8, MONEY $3): the teaser was a dialog; it is a part of the page under the control, so named.
    const teaser = page.getByRole('region', { name: 'Available at launch' });
    await expect(teaser).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('region', { name: 'Export dossier', exact: true }), 'the variant picker never opens behind the teaser').toHaveCount(0);

    await teaser.getByRole('button', { name: 'OK', exact: true }).click();
    await expect(teaser).toHaveCount(0);
    // A download would have fired from the variant picker's commit; give a stray one time to land.
    await page.waitForTimeout(1_500);
    expect(downloads.length, 'no download starts before launch for a non-staff account').toBe(0);
  });

  test('generate → save → export triggers a .pdf download of non-trivial size (staff: exports open before launch)', async ({ page }) => {
    // PDF rendering off the main thread can take a few seconds headless.
    test.setTimeout(90_000);
    await seedAuth(page, MOCK_STAFF_EXPORT_AUTH);
    await showExportLine(page); // no bookmark draws the line before launch (2026-12-25): the journey behind it stays proved here

    const openExport = await savedDossierExportButton(page);
    await openExport.click();

    // ExportSheet: a part of the page since POP-UPS 7, unit (5) (cff58ef4da), no dialog. The primary CTA reads "Export PDF":
    // the kinds are an old canon settlement's alone (row 1200, 53517390a0; OLD "Export Draft Brief" and its two others).
    // ⚠ NAMED EXACTLY, never /Export/i: the loose regex also matched the
    // "Unlock this settlement’s dossier PDF · $2.99" purchase modal, so the
    // dialog assertion below could pass on a sheet that has no variant CTA at
    // all. 'Export dossier' is ExportSheet.jsx's own aria-labelledby title.
    const sheet = page.getByRole('region', { name: 'Export dossier', exact: true });
    await expect(sheet).toBeVisible({ timeout: 10_000 });
    await expect(page.getByRole('dialog'), 'no dialog').toHaveCount(0);
    const commit = sheet.getByRole('button', { name: 'Export PDF', exact: true });
    await expect(commit).toBeVisible();

    // The export runs client-side and triggers an anchor download.
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 60_000 }),
      commit.click(),
    ]);

    expect(download.suggestedFilename()).toMatch(/\.pdf$/i);
    const filePath = await download.path();
    expect(filePath, 'download produced no file').toBeTruthy();
    const { size } = fs.statSync(filePath);
    // A real dossier PDF is comfortably over a few KB; guard against a
    // zero/near-empty artifact.
    expect(size, `pdf was suspiciously small (${size} bytes)`).toBeGreaterThan(2_000);
  });
});
