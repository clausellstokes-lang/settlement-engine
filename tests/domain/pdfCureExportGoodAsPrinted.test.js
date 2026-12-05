/**
 * pdfCureExportGoodAsPrinted.test.js — PDF-CURE D-8 (the fifteenth chair's ruling, 2026-12-05; CLOSE 2's finding at AR-2b).
 *
 * DS-ECO-10's "limited" lines name the town's ONE export ("The outward trade is single-stranded: {good} goes out, ...").
 * Since AR-2b the pool is chosen by the count of exports the PAGE prints (`economyDeskRead.js :: exportPostureShown`), but
 * the {good} was filled from the RECORD's first export (`leadingGoodNoun(eco.primaryExports)`), which can be one the page
 * does not print. 0 of 600 births print it wrong today (the two fills are equal in 600 of 600, and no birth's export
 * passes the fill's lower-case shape, `bareCommonFill`, so the two {good} lines are drawn in none); this test builds the
 * case that would: a record whose first export is "toll revenue" (the page prints no revenue as an export) and whose
 * second is "salt". The posture reads "limited" (one export printed), and the line must name the salt, never the toll.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { economyDeskRead } from '../../src/components/new/economyDeskRead.js';
import { exportsAsPrinted } from '../../src/domain/display/tradeListDisplay.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size */
const birth = (seed, size) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), null, { seed, customContent: {} });

const EXPORTS = ['toll revenue', 'salt'];
/** The posture line for the constructed town under one draw key. @param {any} born @param {string} id */
function postureOf(born, id) {
  const town = { ...born, id, _seed: id, economicState: { ...born.economicState, primaryExports: EXPORTS } };
  const rung = /** @type {any} */ (economyDeskRead(town, { tier: born.tier })).exportPosture;
  return { town, pool: rung?.provenance?.poolKey ?? null, line: String(rung?.sentence ?? '') };
}

describe('D-8: DS-ECO-10\'s {good} is an export the page prints', () => {
  /** @type {any} */ let born;
  beforeAll(async () => { await loadGenerationLawPayloads(); born = birth('pdfcure-thorp-5', 'thorp'); });

  test('the constructed record: its first export is one the page does not print (non-vacuity)', () => {
    const town = { ...born, economicState: { ...born.economicState, primaryExports: EXPORTS } };
    expect(exportsAsPrinted(town)).toEqual(['salt']);
  });

  test('wherever the "limited" line names its good, it names the salt the page prints', () => {
    const ids = Array.from({ length: 60 }, (_, i) => `d8-${i}`);
    let named = 0;
    const failures = collectSeedFailures(ids, (id) => {
      const { pool, line } = postureOf(born, id);
      expect(pool, id).toBe('POSTURE: limited');
      if (!/salt|toll revenue/.test(line)) return; // a line of the pool that names no good
      named += 1;
      expectAbsentWithAnchor(line, 'toll revenue', 'salt', `${id}: the export posture line`);
    });
    expectNoSeedFailures(failures, 'the limited line names only the printed export');
    expect(named).toBeGreaterThan(0);
  });
});
