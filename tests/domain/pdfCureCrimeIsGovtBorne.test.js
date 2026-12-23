/**
 * pdfCureCrimeIsGovtBorne.test.js — PDF-CURE D-7 (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner).
 *
 * "CRIME IS THE GOVERNMENT" IS SAID ONLY WHERE A CRIMINAL POWER STANDS. The safety profile's `crimeIsGovt` is raised before
 * the roster of powers exists (`priorityHelpers.js`), on a criminal house by its name, and a lone "Smuggling waypoint" is
 * such a house: the flag stood in towns whose powers hold no criminal faction, and the power desk's structure line (DS-POW-5)
 * said the gang bosses rule there ("There is no law at Kilfield but what the gang bosses enforce. ..."). Measured: 3 of
 * 1,300 births (600 at the defaults, 700 at the criminal dial), every one a waypoint's town. The desk now hands the key the
 * flag only where a criminal power holds a seat (`crimeSignal.js`'s `seated`); no birth moves (the record is untouched).
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { powerDeskRead } from '../../src/components/new/powerDeskRead.js';
import { flagsBorne, structureFlagPoolKey } from '../../src/domain/display/stateProse/powerStateProse.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size @param {object} [law] */
const birth = (seed, size, law = {}) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), ...law }, null, { seed, customContent: {} });
/** @param {any} town */
const readOf = (town) => ({
  flag: town.economicState?.safetyProfile?.flags?.crimeIsGovt === true,
  criminal: (town.powerStructure?.factions || []).filter((/** @type {any} */ f) => f?.category === 'criminal').map((/** @type {any} */ f) => f.faction),
  key: /** @type {any} */ (powerDeskRead(town, {})).structureFlag?.provenance?.poolKey ?? null,
});

// Vatansaray and Drumshaw: the flag raised on a Smuggling waypoint, no criminal power (both drew the line at 87914ae586)
const WAYPOINT = /** @type {Array<[string, string]>} */ ([['pdfcure-hamlet-1', 'hamlet'], ['pdfcure-village-53', 'village']]);
// Ventoplenum and Bhagaagam: the flag beside a Thieves' Guild and a bought hall; the line stays
const BORNE = /** @type {Array<[string, string]>} */ ([['pdfcure-town-66', 'town'], ['pdfcure-town-80', 'town']]);

describe('D-7: the structure line says crime governs only where a criminal power stands', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  // D-7b (2026-12-05): a waypoint alone no longer raises the flag at birth, so the town here is the one a SAVED record holds
  // (a town saved before D-7b keeps its stored flag until its next save): the desk still draws no gang-boss line over it
  /** @param {any} town */
  const savedWithOldFlag = (town) => ({ ...town, economicState: { ...town.economicState, safetyProfile: { ...town.economicState.safetyProfile, flags: { ...town.economicState.safetyProfile.flags, crimeIsGovt: true } } } });
  test('a saved town whose only criminal house is a smuggling waypoint, carrying the old flag: the line is not drawn', () => {
    const failures = collectSeedFailures(WAYPOINT, ([seed, size]) => {
      // 2026-12-23 (81215189b0, R126): a place born today lists Organized Crime wherever a house supports it, a waypoint too, so the saved town
      // with no criminal power is one of the seat law it was saved under
      const town = savedWithOldFlag(birth(seed, size, { _seatLawVersion: 2 }));
      const { flag, criminal, key } = readOf(town);
      expect(flag, `${town.name}: the flag (non-vacuity)`).toBe(true);
      expect(criminal, town.name).toEqual([]);
      expect((town.institutions || []).map((/** @type {any} */ i) => i?.name), town.name).toContain('Smuggling waypoint');
      expect(key, `${town.name}: the structure line`).not.toBe('FLAG: crimeIsGovt');
      // born today, a waypoint and its small criminal power raise no flag, and the line is not drawn
      const today = readOf(birth(seed, size));
      expect(today.criminal, `${town.name} today`).toEqual(['Organized Crime']);
      expect([today.flag, today.key], `${town.name} today`).toEqual([false, null]);
    });
    expectNoSeedFailures(failures, 'no gang-boss line without a criminal power');
  });

  test('a town with a criminal power: the line is drawn as before', () => {
    const failures = collectSeedFailures(BORNE, ([seed, size]) => {
      const town = birth(seed, size);
      const { flag, criminal, key } = readOf(town);
      expect(flag, town.name).toBe(true);
      expect(criminal.length, town.name).toBeGreaterThan(0);
      expect(key, town.name).toBe('FLAG: crimeIsGovt');
    });
    expectNoSeedFailures(failures, 'the line stands where a criminal power bears it');
  });

  test('the flags a power bears: a seated criminal power keeps the flag; without one the next flag speaks, or none', () => {
    const flags = { crimeIsGovt: true, merchantArmy: true };
    expect(structureFlagPoolKey(flagsBorne(flags, [{ faction: "Thieves' Guild", category: 'criminal' }]))).toBe('FLAG: crimeIsGovt');
    expect(structureFlagPoolKey(flagsBorne(flags, [{ faction: 'Merchant Guilds', category: 'economy' }]))).toBe('FLAG: merchantArmy');
    expect(structureFlagPoolKey(flagsBorne({ crimeIsGovt: true }, []))).toBeNull();
    expect(structureFlagPoolKey(flagsBorne({ crimeIsGovt: true }, undefined))).toBeNull();
    expect(flagsBorne(flags, [])).not.toBe(flags);
    expect(flags.crimeIsGovt).toBe(true); // the record's flags are never written
  });
});
