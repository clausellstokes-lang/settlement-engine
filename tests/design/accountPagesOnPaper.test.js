/**
 * tests/design/accountPagesOnPaper.test.js: CARDS 4, GROUP (f) (the chair's seating word of 2026-12-20). The account's pages
 * print credits, prices, plans' names and what the account holds, so each file is redrawn in a commit of its own, style only:
 * its notices, warnings and questions lose their side bars and their pale grounds, and the bar's 3 px join the left padding so
 * the words keep their place. Not one word, role, live region, condition or handler changes. A row per file, added as the file
 * is built: a side bar or the old pale ground put back in that file reds its row. (The pin, `boxedPanels.test.js`, holds the
 * side bars too; this case holds the grounds beside them.) The states are mostly errors and replies of the server, FORCED by
 * nothing here and not walked; the question that asks before an account's deletion is walked in
 * `e2e/account-questions-on-paper.spec.js`.
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { everyRow } from '../helpers/everyRow.js';

const BUILT = [
  'AccountAiKeysSection.jsx',
  'AccountAutoReloadPanel.jsx',
  'AccountDataPrivacySection.jsx',
  'AccountRecoveryQuestionsSection.jsx',
  'AccountSeatTransferPanel.jsx',
  'AccountShareTakeDown.jsx',
];

describe("the account's pages are written on the paper", () => {
  test('%s draws no side bar and no pale ground', () => everyRow(BUILT, (name) => {
    const src = readFileSync(`src/components/account/${name}`, 'utf8');
    expect(src).toMatch(/export /);
    // anchored: the same source is found to hold an export on the line above
    expect(src, 'a side bar').not.toMatch(/borderLeft:\s*`[234]px solid/);
    expect(src, 'the old pale ground of a notice').not.toMatch(/background:\s*swatch\['#FAF8F4'\]/); // anchored: the same source is found to hold an export above
  }));

  test("the AI keys' status row stands on the paper: no box and no ground of its own (the chair's word of 11:55 UTC)", () => {
    const src = readFileSync('src/components/account/AccountAiKeysSection.jsx', 'utf8');
    const at = src.indexOf('Key-health status');
    expect(at, 'the status row (positive control)').toBeGreaterThan(0);
    const row = src.slice(at, src.indexOf('\n', src.indexOf('<div style=', at)));
    expect(row).toMatch(/<div style=/);
    // anchored: the same row is found to hold its styled div on the line above
    expect(row, 'no box').not.toMatch(/border:\s*`1px solid/);
    expect(row, 'no ground').not.toMatch(/background:/); // anchored: the same row is found to hold its styled div above
  });
});
