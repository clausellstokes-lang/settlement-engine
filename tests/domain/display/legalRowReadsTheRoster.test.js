/**
 * legalRowReadsTheRoster.test.js — W2-C-LEAVES-SIDE (2026-11-13; the chair's added row, the cut's #575): "Legal
 * Infrastructure · Court only" in a town with no courthouse and no prison on its roster, the status taken from the flag
 * `compound.inst.hasCourtSystem` (a name test that takes every Town hall for a court). RULED: the row names a court only
 * where a house on the live roster holds one; where flag and roster disagree the roster governs the page, and the
 * record's disagreement is named with its count (the hand-back: 37 of the census's 720).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { deriveSupportingCapabilities } from '../../../src/domain/display/defenseDisplay.js';

/** The increment's own shape (CENSUS-2 seedcfg.mjs, rww-). @param {string} seed */
const birthRww = (seed) => {
  const m = /** @type {RegExpMatchArray} */ (seed.match(/^rww-(\w+)-([a-z_+]+)-\d+$/));
  const stresses = m[2] === 'calm' ? [] : m[2].split('+');
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: m[1], selectedStressesRandom: false,
    selectedStresses: stresses, _randomizePriorities: true }), null, { seed, customContent: {} });
};
/** @param {any} s */
const legal = (s) => deriveSupportingCapabilities(s).find((c) => c.label === 'Legal Infrastructure');
/** @param {string[]} houses @param {Array<{name:string,institution:string}>} services @param {boolean} [prison] */
const town = (houses, services = [], prison = false) => ({
  institutions: houses.map((name) => ({ name })), availableServices: { civic: services },
  economicState: { compound: { inst: { hasCourtSystem: true, hasPrison: prison } } },
});

describe('the Legal Infrastructure row names a court only where a house holds one (#575)', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  test('the unit: a Town hall that draws permits and taxes holds no court; one that draws dispute arbitration does; a courthouse does', () => {
    expect(legal(town(['Town hall'], [{ name: 'Permit applications', institution: 'Town hall' }]))?.status).toBe('None');
    // RE-KEYED BY IDENTITY 2026-11-18 (FAULTS-WATCH item 5, the chair's): the row's prison is the LIVE roster's (`defenceOf(...).prison`),
    // not the stamped `compound.inst.hasPrison`, so the prison the claim needs stands on the roster beside the flag
    expect(legal(town(['Town hall', 'Prison'], [], true))?.status).toBe('Prison only');
    expect(legal(town(['Town hall'], [{ name: 'Dispute arbitration', institution: 'Town hall' }]))?.status).toBe('Town hall bench only'); // TAIL-DISPLAY-CIVIC-4 V6: the bench that stands, re-keyed by identity
    expect(legal(town(['Courthouse', 'Prison'], [], true))?.status).toBe('Court + Prison'); // RE-KEYED BY IDENTITY 2026-11-18 (item 5): the prison on the roster
    expect(legal(town(['Town hall'], [{ name: 'Dispute arbitration', institution: 'Town council' }]))?.status, 'a service of a house not here').toBe('None');
  });

  // RE-KEYED 2026-12-23 (RUN 19; 3d53e4737e, what stands where): rww-town-calm-1's Town hall offers dispute arbitration now, so its bench stands and the row rightly says so; the lowest
  // calm town whose flag says a court while no house holds one is rww-town-calm-4
  test('the reader\'s towns: rww-town-calm-4\'s Town hall holds no court; the flag said one', () => {
    const s = birthRww('rww-town-calm-4');
    expect(s.economicState.compound.inst.hasCourtSystem, 'anchored: the flag').toBe(true);
    expect(s.institutions.some((/** @type {any} */ i) => /courthouse|court buildings/i.test(i.name)), 'anchored: no courthouse').toBe(false);
    expect(legal(s)?.status).toBe('None');
  }, 60000);
});
