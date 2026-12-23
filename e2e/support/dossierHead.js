/**
 * e2e/support/dossierHead.js: WHERE A DOSSIER PRINTS ITS KIND AND ITS POPULATION, read in one place.
 *
 * The dark bar printed "Town . population 344" until FIXES 6, (BB) (f02352aace, the owner's words of 2026-12-19: "just simplify it
 * shorten it"). The kind and the population stand at the head of the Overview's sheet since, in the head's formula line
 * (src/components/organic/Devices.jsx). The dots between its parts are drawn by the stylesheet, so they are not in the text.
 *
 * Not a spec file: Playwright's default testMatch does not collect it.
 */
import { expect } from '@playwright/test';

const KINDS = '(thorpe?|hamlet|village|town|city|capital|metropolis)';

/** The head's line of a dossier: its kind, then its population. `kind` asks for one kind alone. */
export function dossierMeta(page, kind = KINDS) {
  return page.locator('main .lk-head__formula').filter({ hasText: new RegExp(`^\\s*${kind}\\s*population\\s*\\d`, 'i') }).first();
}

/** A forged dossier stands: the reveal is skipped, the head's line is drawn and the wait for the dossier's code is over. */
export async function waitForDossier(page, { kind = KINDS, timeout = 30_000 } = {}) {
  await page.keyboard.press('Escape').catch(() => {});
  await expect(dossierMeta(page, kind)).toBeVisible({ timeout });
  await expect(page.getByText(/^Laying out .*\u2026$/), 'the wait\'s line (GenerateWizard.jsx) is gone').toHaveCount(0, { timeout: 30_000 });
}
