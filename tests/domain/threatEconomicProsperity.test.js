/**
 * tests/domain/threatEconomicProsperity.test.js — AR-7 (the chair's ruling of 2026-12-04, (B) with its fallback).
 *
 * THE GUARANTEE: the threat assessment's Economic Survival line never calls money short in a town the defense desk's own
 * prosperity reader calls well off (its row's mark "prosperity: ≥ prosperous", read through factsOf). There, with money
 * late and no force standing, the clause is withheld and the rest of the line printed ("A long crisis would empty the
 * reserves."); everywhere else the line is as it was.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';

const SHORT = 'Money is already short; a long crisis would empty the reserves.';
const WITHHELD = 'A long crisis would empty the reserves.';
/** @type {Array<{ seed: string, prosperous: boolean, line: string }>} */
const rows = [];
beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (const tier of ['thorp', 'hamlet']) {
    for (let i = 0; i < 100; i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} });
      const econ = buildThreatAssessment(s).find((r) => r.label === 'Economic Survival');
      rows.push({ seed, prosperous: atomHolds('prosperity: ≥ prosperous', factsOf(s)) === true, line: String(econ?.assess || '') });
    }
  }
}, 600_000);

describe('the Economic Survival line agrees with the prosperity the page prints (AR-7)', () => {
  it('the corpus holds late-money towns both well off and not (non-vacuity)', () => {
    expect(rows.filter((r) => r.prosperous && r.line === WITHHELD).length).toBeGreaterThan(0);
    expect(rows.filter((r) => !r.prosperous && r.line === SHORT).length).toBeGreaterThan(0);
  });
  it('no well-off town is told its money is short', () => {
    expect(rows.filter((r) => r.prosperous && r.line.includes('Money is already short')).map((r) => r.seed)).toEqual([]);
  });
  it('the withheld line stands only in a well-off town', () => {
    expect(rows.filter((r) => !r.prosperous && r.line === WITHHELD).map((r) => r.seed)).toEqual([]);
  });
});
