/**
 * THE LISTS ON ECONOMICS HAVE THE COLUMNS THEY HAD (the owner, 2026-12-25; src/styles/organicEconomicsLedger.css). They had been set
 * in two and four columns on a wide sheet and stand again as before. The figures are those of e604dbd5d4, read there on this same
 * settlement at the same three widths: the two lists of trade side by side from a desk on, each in one column, and what is made in
 * the place in two on a tablet and three from a desk on. A window of 2560 has no more than one of 1440.
 */
import { test, expect } from '@playwright/test';
import { makeSettlement, prepare, settle } from './support/pageProof.js';

test.skip(({ browserName, isMobile }) => browserName !== 'chromium' || isMobile, 'Measured in Chromium; the windows are set by the case itself');

const AS_BEFORE = {
  768: { sideBySide: 1, Exports: 1, Imports: 1, 'Produced locally': 2 },
  1440: { sideBySide: 2, Exports: 1, Imports: 1, 'Produced locally': 3 },
  2560: { sideBySide: 2, Exports: 1, Imports: 1, 'Produced locally': 3 },
};

test('Economics at 768, 1440 and 2560: the columns it had', async ({ page }) => {
  test.setTimeout(120_000);
  await prepare(page, { who: 'paid', seed: ['save'] }, await makeSettlement(process.cwd()), 'economics-columns');
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/settlements/proof-save-1');
  await expect(page.locator('[role="tabpanel"]')).toBeVisible({ timeout: 40_000 });
  await page.getByRole('tab', { name: 'Systems', exact: true }).first().click();
  await page.locator('#sf-tab-economics').click();
  await expect(page.locator('#sf-panel-economics .lk-roll__list').first()).toBeVisible({ timeout: 30_000 });
  for (const [width, want] of Object.entries(AS_BEFORE)) {
    await page.setViewportSize({ width: Number(width), height: 1000 });
    await settle(page);
    const got = await page.evaluate((names) => {
      const panel = document.querySelector('#sf-panel-economics');
      const lists = [...panel.querySelectorAll('.lk-roll__list')];
      const out = { sideBySide: getComputedStyle(panel.querySelector('.lk-ledger-lists')).gridTemplateColumns.split(' ').length };
      for (const l of lists) {
        const head = l.closest('.lk-roll').textContent.trim();
        const name = names.find((n) => head.startsWith(n)) || head.slice(0, 30);
        const drawn = new Set([...l.children].map((li) => Math.round(li.getBoundingClientRect().left))).size;
        out[name] = drawn; // the columns its entries stand in, not the sheet's word for them
      }
      return out;
    }, Object.keys(want));
    expect(got, `at ${width}`).toEqual(want);
  }
});
