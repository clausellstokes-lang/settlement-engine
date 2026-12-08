import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  ACTIONS, countWords, loadEverything, makeSettlement, prepare, readPrintedText, settle,
} from './support/pageProof.js';

/**
 * e2e/page-words.spec.js — THE COUNT OF A PAGE'S WORDS MAY ONLY FALL (REBUILD-GUARD 1, part 2; the
 * site roadmap's 3.2, "How it is held after building": "A test holds each page's count of words,
 * so that it can only fall unless he says otherwise"; its 9.1).
 *
 * THE TABLE, e2e/page-words.table.json: one row a page, its address and the state it needs (who
 * is signed in, a saved settlement, the configured server for the gallery's family, a named
 * step), and `words`: the count of the page's OWN words (inside <main>; the shell's row counts
 * the header's and footer's) at 1440 x 900, taken at the wave-0 tip 318729abca. The counter and
 * the states are e2e/support/pageProof.js, the same module the proof tool takes pages with.
 *
 * THE RULE. A page whose count RISES above its row fails. A builder that cuts words lowers the
 * row in the same commit (by hand, or from a proof run: `proofPages.mjs words-table`, which
 * never raises a row). A row raised is a figure for the owner's signing, never a builder's. A
 * page that falls below its row passes and is noted in the test's annotations. The legal pages
 * are held to the character instead (tests/copy/legalTextPin.test.jsx).
 */

const ROOT = fileURLToPath(new URL('..', import.meta.url));
const TABLE = JSON.parse(readFileSync(new URL('./page-words.table.json', import.meta.url), 'utf8'));
// The Supabase-configured server of playwright.config.js (CONFIGURED_URL); its backend is
// answered from fixed data by pageProof.js :: stubGalleryBackend.
const CONFIGURED_URL = 'http://localhost:5174';

test.skip(({ browserName }) => browserName !== 'chromium', 'counted in Chromium at 1440');
test.use({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce', locale: 'en-GB', timezoneId: 'UTC' });

/** @type {object} */
let settlement;
test.beforeAll(async () => {
  settlement = await makeSettlement(ROOT);
});

test('the table is whole: every row carries an address and a count', () => {
  expect(TABLE.rows.length).toBeGreaterThan(40);
  for (const row of TABLE.rows) {
    expect(typeof row.path, row.id).toBe('string');
    expect(Number.isInteger(row.words) && row.words >= 0, `${row.id}: words`).toBe(true);
  }
  expect(new Set(TABLE.rows.map((r) => r.id)).size, 'one row a page').toBe(TABLE.rows.length);
});

for (const row of TABLE.rows) {
  test(`${row.id} (${row.path}) prints no more than ${row.words} words of its ${row.part === 'shell' ? 'shell' : 'own'}`, async ({ page, baseURL }) => {
    test.setTimeout(90_000);
    await prepare(page, row, settlement, `${row.id}@1440`);
    await page.goto((row.server === 'configured' ? CONFIGURED_URL : baseURL) + row.path);
    const held = { loading: !!row.holdsLoading };
    await settle(page);
    if (row.action) { await ACTIONS[row.action](page); await settle(page, held); }
    await loadEverything(page);
    await settle(page, held);
    // The dev server's own panels (src/App.jsx: DevFlagPanel, DevEmailBanner, under
    // import.meta.env.DEV) are not in the production build the table was counted on.
    await page.evaluate(() => {
      for (const el of document.querySelectorAll('[title="Open feature flag panel (DEV only)"], [aria-label="Dismiss email-unconfigured banner"]')) {
        (el.getAttribute('title') ? el : el.closest('[role="alert"]') || el).style.display = 'none';
      }
    });
    const printed = await page.evaluate(readPrintedText);
    const words = countWords(row.part === 'shell' ? printed.shell : printed.page);
    expect(words, `${row.id} prints ${words} words against its row's ${words > row.words ? 'CEILING' : 'count'} of ${row.words}; a count that rises is the owner's to sign, and the row is not raised by a builder`).toBeLessThanOrEqual(row.words);
    if (words < row.words) test.info().annotations.push({ type: 'row may fall', description: `${row.id}: ${row.words} -> ${words}` });
  });
}
