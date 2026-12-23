/**
 * goodNamesPrintedJournal.test.jsx: THE FOUNDRY JOURNAL PRINTS A GOOD'S NAME IN BRITISH SPELLING (SPELLING 5, group
 * (E), the journal's commit; the chair's ruling of 09:59 UTC on 2026-12-20, AA-13 point 10 (a), B 3 of the seating of
 * SPELLING 5).
 *
 * A PRINT READS THE TABLE (`src/domain/display/goodNamesPrinted.js`), A KEY OR A MATCH KEEPS THE STORED NAME. The
 * journal's print sites (`src/foundry/journalPages.js`): the Resources page's nearby and depleted grounds and its
 * Exploitation table (the resource, and a joined output split and each piece read). Births of the census's r2r- arm,
 * measured over 600.
 *
 * OWED TO THE TAB'S COMMIT: the Economics page's Exports and Imports lines print through `tradePillWord`, which reads
 * the table in the commit that turns the pill and the price list together; until then those two lines are set aside here
 * by name.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';

vi.mock('../../src/store/index.js', () => {
  const data = { campaigns: [] };
  function useStore(selector) { return selector(data); }
  useStore.subscribe = () => () => {};
  useStore.getState = () => data;
  return { useStore, default: useStore };
});

import { buildViewModel } from '../../src/pdf/lib/viewModel.js';
import { buildJournalPages } from '../../src/foundry/journalPages.js';
import { GOOD_NAMES_PRINTED } from '../../src/domain/display/goodNamesPrinted.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { everyRow } from '../helpers/everyRow.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The journal's lines for a birth of the census's r2r- arm. @param {string} seed */
const journalLines = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^r2r-(\w+)-\d+$/));
  const town = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
  return { town, lines: buildJournalPages(buildViewModel({ settlement: town }), { settlement: town }).flatMap((p) => p.markdown.split('\n')) };
};
const esc = (/** @type {string} */ s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const KEY_RE = new RegExp(`\\b(${Object.keys(GOOD_NAMES_PRINTED).map(esc).join('|')})\\b`);
/** The pill's two lines (OWED TO THE TAB'S COMMIT). */
const PILL_LINE = /^- \*\*(Exports|Imports):\*\* /;

describe('the journal prints a good\'s name in British spelling; a key or a match keeps the stored name', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('r2r-thorp-38 holds "woolen cloth" as a chain\'s final product; the Exploitation table prints "woollen cloth"', () => {
    const { town, lines } = journalLines('r2r-thorp-38');
    expect(JSON.stringify(town).includes('woolen cloth'), 'anchored: the record stores the name').toBe(true);
    expect(lines.some((l) => l.includes('woollen cloth'))).toBe(true);
  }, 180000);

  test('%s: no line of the journal holds a stored name of the table (the pill\'s two lines set aside)', () => everyRow(['r2r-thorp-38', 'r2r-town-58', 'r2r-hamlet-49', 'r2r-hamlet-22', 'r2r-city-4', 'r2r-city-54', 'r2r-thorp-7'], (seed) => {
      expect(journalLines(seed).lines.filter((l) => KEY_RE.test(l) && !PILL_LINE.test(l))).toEqual([]);
    }), 180000);
});
