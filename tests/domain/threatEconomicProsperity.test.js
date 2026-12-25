/**
 * tests/domain/threatEconomicProsperity.test.js — AR-7 (the chair's ruling of 2026-12-04, (B) with its fallback).
 *
 * THE GUARANTEE: the threat assessment's Economic Survival line never calls money short in a town the defense desk's own
 * prosperity reader calls well off (its row's mark "prosperity: ≥ prosperous", read through factsOf). There, with money
 * late and no force standing, the clause is withheld and the rest of the line printed ("Nothing is laid by for a long
 * crisis."); everywhere else the line is as it was.
 * AR-7b (the chair's ruling of 2026-12-04): the same reader, the same condition, for the two other leads that deny a
 * well-off town's money: "The defenders are already paid late; …" loses its lead and keeps the rest, and "There is no
 * money to meet a crisis; …" takes the fallback.
 * AR-7c (the fifteenth chair's ruling, 2026-12-05; PDF-CURE): the same condition WIDENED BY ONE TIER, well off = Comfortable or
 * better ("prosperity: ≥ comfortable", the vocabulary's own band): a Comfortable town printed "Money is already short; …"
 * beside its own snapshot's "Comfortable prosperity cushions shocks" (123 of 1,200 births, every one printing that line).
 * The flag below is the widened reader; the Comfortable arm proves the widening holds in towns that read Comfortable alone.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { buildThreatAssessment } from '../../src/domain/display/threatAssessment.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { atomHolds } from '../../src/domain/facts/factVocabulary.js';

// SLIPS (2026-12-25): below Adequate nothing is laid by, as the desk's row says beside it, so no line empties reserves; a rich town has a little
const SHORT = 'Money is already short, and nothing is laid by for a long crisis.';
const WITHHELD = 'Nothing is laid by for a long crisis.';
const WITHHELD_RICH = 'What is laid by would not last a long crisis.';
/** @type {Array<{ seed: string, prosperous: boolean, comfortable: boolean, line: string }>} */
const rows = [];
beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (const tier of ['thorp', 'hamlet']) {
    for (let i = 0; i < 100; i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} });
      const econ = buildThreatAssessment(s).find((r) => r.label === 'Economic Survival');
      // `prosperous` is the desk's well-off reader as AR-7c widens it (≥ comfortable); `comfortable` marks the tier it gained
      const atLeastComfortable = atomHolds('prosperity: ≥ comfortable', factsOf(s)) === true;
      // ROUND 1, wealth (2026-12-25): the reader is one step wider again, Moderate or better, the band the header and the tile call neither poor nor rich
      const wellOff = atomHolds('prosperity: ≥ moderate', factsOf(s)) === true;
      rows.push({ seed, prosperous: wellOff, comfortable: atLeastComfortable && atomHolds('prosperity: ≥ prosperous', factsOf(s)) !== true, line: String(econ?.assess || '') });
    }
  }
}, 600_000);

const DENYING = /Money is already short|The defenders are already paid late|There is no money to meet a crisis/;

describe('the Economic Survival line agrees with the prosperity the page prints (AR-7)', () => {
  it('the corpus holds late-money towns both well off and not (non-vacuity)', () => {
    expect(rows.filter((r) => r.prosperous && r.line === WITHHELD).length).toBeGreaterThan(0);
    expect(rows.filter((r) => !r.prosperous && r.line === SHORT).length).toBeGreaterThan(0);
  });
  it('no well-off town is told its money is short', () => {
    expect(rows.filter((r) => r.prosperous && r.line.includes('Money is already short')).map((r) => r.seed)).toEqual([]);
  });
  it('the withheld line stands only in a well-off town', () => {
    expect(rows.filter((r) => !r.prosperous && [WITHHELD, WITHHELD_RICH].includes(r.line)).map((r) => r.seed)).toEqual([]);
  });
});

describe('a town read Comfortable is well off too (AR-7c)', () => {
  it('the corpus holds Comfortable towns whose denying lead is withheld (non-vacuity)', () => {
    expect(rows.filter((r) => r.comfortable && r.line === WITHHELD).length).toBeGreaterThan(0);
  });
  it('no Comfortable town prints a denying lead', () => {
    expect(rows.filter((r) => r.comfortable && DENYING.test(r.line)).map((r) => `${r.seed}: ${r.line}`)).toEqual([]);
  });
});

describe('no lead that denies the money prints in a well-off town, whatever its force (AR-7b)', () => {
  // the corpus's well-off towns whose band is late with a force, or none (ar-hamlet-13, -30, -72 at 899ce2795)
  const named = () => rows.filter((r) => ['ar-hamlet-13', 'ar-hamlet-30', 'ar-hamlet-72'].includes(r.seed));
  it('the named towns read well off (non-vacuity)', () => {
    expect(named().map((r) => r.prosperous)).toEqual([true, true, true]);
  });
  it('no well-off town prints a denying lead', () => {
    expect(rows.filter((r) => r.prosperous && DENYING.test(r.line)).map((r) => `${r.seed}: ${r.line}`)).toEqual([]);
  });
  it('the late-paid line keeps the rest of its words, without the lead', () => {
    expect(named().find((r) => r.seed === 'ar-hamlet-30')?.line).toBeOneOf([WITHHELD, WITHHELD_RICH]);
    expect(named().find((r) => r.seed === 'ar-hamlet-13')?.line).toBeOneOf([WITHHELD, WITHHELD_RICH]);
  });
});
