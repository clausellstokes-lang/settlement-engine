/**
 * tests/domain/systemStateCrimeDriverShown.test.js — AR-9 (the chair's ruling of 2026-12-04; vetoable by the owner).
 *
 * THE GUARANTEE: the Volatility driver "Crime well-suppressed" prints, on the owner's page and in the PDF alike (one reader,
 * `display/systemStateLinesShown.js :: dimensionLinesShown`), only where the town's own criminal reads agree: it is absent
 * where the governing power is of the criminal kind (the power desk's seat read, `seatLensOf`) and where the Foundations
 * print the Criminal-opportunity grade Elevated or worse (`deriveCausalState` through `foundationBandShown`). No other
 * line moves.
 */
import { describe, it, expect, beforeAll } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { deriveSystemState } from '../../src/domain/state/deriveSystemState.js';
import { deriveCausalState } from '../../src/domain/causalState.js';
import { foundationBandShown } from '../../src/domain/display/foundationBandShown.js';
import { seatLensOf } from '../../src/domain/spatial/cohesionWeave.js';
import { dimensionLinesShown } from '../../src/domain/display/systemStateLinesShown.js';

const DRIVER = 'Crime well-suppressed';
const ELEVATED = new Set(['strained', 'critical', 'collapsed']);
/** @type {Array<{ seed: string, s: any, held: string[], printed: { drivers: string[], risks: string[] }, risks: string[], contrary: boolean, criminalSeat: boolean }>} */
const births = [];
const elevatedOf = (s) => ELEVATED.has(foundationBandShown(s, 'criminal_opportunity', deriveCausalState(s).variables?.criminal_opportunity?.band || 'adequate'));

beforeAll(async () => {
  if (loadGenerationLawPayloads) await loadGenerationLawPayloads();
  for (const tier of ['thorp', 'hamlet']) {
    for (let i = 0; i < 100; i += 1) {
      const seed = `ar-${tier}-${i}`;
      const s = JSON.parse(JSON.stringify(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: tier }), null, { seed, customContent: {} })));
      const vol = deriveSystemState(s).volatility;
      const criminalSeat = seatLensOf(s)?.rulingPower === 'criminal';
      births.push({ seed, s, held: [...vol.drivers], risks: [...vol.risks], printed: dimensionLinesShown('volatility', vol, s), criminalSeat, contrary: criminalSeat || elevatedOf(s) });
    }
  }
}, 600_000);

describe('"Crime well-suppressed" prints only where the town\'s criminal reads agree (AR-9)', () => {
  it('the corpus holds the driver both beside a contrary read and beside an agreeing one (non-vacuity)', () => {
    expect(births.filter((b) => b.held.includes(DRIVER) && b.contrary).length).toBeGreaterThan(0);
    expect(births.filter((b) => b.held.includes(DRIVER) && !b.contrary).length).toBeGreaterThan(0);
  });

  it('it is printed exactly where the model holds it and no contrary read stands', () => {
    const wrong = births.filter((b) => b.printed.drivers.includes(DRIVER) !== (b.held.includes(DRIVER) && !b.contrary)).map((b) => b.seed);
    expect(wrong).toEqual([]);
  });

  it('no other driver or risk moves', () => {
    for (const b of births) {
      expect(b.printed.drivers.filter((d) => d !== DRIVER), b.seed).toEqual(b.held.filter((d) => d !== DRIVER));
      expect(b.printed.risks, b.seed).toEqual(b.risks);
    }
  });

  // A criminal seat also lifts the causal grade on a real record (the model reads the seat), so the two reads cannot be
  // separated here: the arm holds the seat's case on its own birth, the grade's case is the property above.
  it('a criminal seat withholds it', () => {
    const b = births.find((x) => x.held.includes(DRIVER) && !x.contrary);
    expect(b, 'a birth whose driver stands').toBeTruthy();
    const s = JSON.parse(JSON.stringify(b.s));
    const seat = s.powerStructure.factions.find((f) => f.isGoverning === true) || s.powerStructure.factions[0];
    seat.isGoverning = true;
    seat.category = 'criminal';
    expect(seatLensOf(s)?.rulingPower).toBe('criminal');
    expect(dimensionLinesShown('volatility', { drivers: b.held, risks: b.risks }, s).drivers).not.toContain(DRIVER); // anchored: the same lines on the unchanged birth print it (the arm above)
    expect(dimensionLinesShown('volatility', { drivers: b.held, risks: b.risks }, b.s).drivers).toContain(DRIVER);
  });
});
