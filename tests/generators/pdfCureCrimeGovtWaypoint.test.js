/**
 * pdfCureCrimeGovtWaypoint.test.js — PDF-CURE D-7b (the fifteenth chair's ruling, 2026-12-05; VETOABLE by the owner).
 *
 * A LONE SMUGGLING WAYPOINT DOES NOT MAKE CRIME THE GOVERNMENT. The stress flag `crimeIsGovt` is raised before the roster of
 * powers exists (`priorityHelpers.js :: getStressFlags`), on a criminal house by name, and "smuggling" was one of the
 * words: a lone waypoint (a stop on someone else's route, no criminal body of the town's own) raised it in towns that hold
 * no criminal power, and the birth wrote its consequences: the stability label "Unstable — criminal governance", the safety
 * label "Dangerous — Criminal Governance", the crime type "Criminal governance", the gang's dispute court among the services,
 * a plot hook. Measured over 2,000 births (700 at the criminal dial, 700 with it fixed, 600 at the defaults): 3 towns, each
 * a waypoint's town with no criminal power; every other birth byte-equal, field for field. A town saved before this keeps
 * what it stored until its next save.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const RIDERS = { _institutionToggles: {}, _categoryToggles: {}, _goodsToggles: {}, _servicesToggles: {}, _randomizePriorities: true };
/** @param {string} seed @param {string} size @param {Record<string, number>} [laws] */
const birth = (seed, size, laws = {}) => generateSettlementPipeline({ ...birthConfig({ ...DEFAULT_CONFIG, settType: size, ...RIDERS }), ...laws }, null, { seed, customContent: {} });
/** The flag and everything the birth writes from it. @param {any} t */
const readOf = (t) => {
  const sp = t.economicState?.safetyProfile || {};
  return {
    flag: sp.flags?.crimeIsGovt === true,
    criminal: (t.powerStructure?.factions || []).filter((/** @type {any} */ f) => f?.category === 'criminal').map((/** @type {any} */ f) => f.faction),
    houses: (t.institutions || []).map((/** @type {any} */ i) => String(i?.name)).filter((n) => /smuggl|thie|gang|black market|front business|gambl|underground|assassin/i.test(n)),
    stability: t.powerStructure?.stability ?? null,
    safetyLabel: sp.safetyLabel ?? null,
    crimeTypes: (sp.crimeTypes || []).map((/** @type {any} */ c) => c?.type),
    court: Object.values(t.availableServices || {}).flat().map((/** @type {any} */ s) => s?.name).filter((n) => /\(criminal\)/.test(String(n))),
  };
};

// Vatansaray and Drumshaw: a smuggling waypoint, no criminal power (the flag raised at 981e60db48), with what each reads now
const WAYPOINT = /** @type {Array<[string, string, string, string, string[]]>} */ ([
  ['pdfcure-hamlet-1', 'hamlet', 'Vulnerable (decisions shaped from outside)', 'Unsafe', []], // RE-AIMED 2026-12-25: Moderate -> Unsafe, safety counts the houses of order and this hamlet has none (1943778443)
  // RE-KEYED BY IDENTITY 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a): the same village, its one criminal
  // house and its stability and safety words as they were; its magic stands higher, so its hedge wizard's trade writes "Magical crime" where "Background crime" stood
  // (`safetyProfile.js`: the background row is written where no other is)
  ['pdfcure-village-53', 'village', 'Anxious — people fear the sickness more than they heed orders', 'Dangerous — Plague Unrest — Plague Conditions', ['Magical crime', 'quarantine violation', 'plague profiteering']],
]);
// Ventoplenum and Bhagaagam: a Thieves' Guild and a bought hall beside their gangs; the flag and its words stand
const BORNE = /** @type {Array<[string, string]>} */ ([['pdfcure-town-66', 'town'], ['pdfcure-town-80', 'town']]);

describe('D-7b: crime is the government only where more than a smuggling waypoint stands', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  // Since 2026-12-23 (every major power for every settlement, 81215189b0) the waypoint's house puts Organized Crime on the list, so no birth of today
  // holds a waypoint and no criminal power (0 of 17 lone waypoints in 1,450 births). The case reads both: the town under the law before the grid of
  // governments, where no criminal power stands, and the town of today, where one does and the waypoint still makes no government
  test.each([['the older law, no criminal power', { _seatLawVersion: 2 }, []], ['today, Organized Crime listed', {}, ['Organized Crime']]])('a waypoint\'s town (%s): no flag, and the birth writes none of its words', (_, laws, criminal) => {
    const failures = collectSeedFailures(WAYPOINT, ([seed, size, stability, safetyLabel, crimeTypes]) => {
      const r = readOf(birth(seed, size, laws));
      expect(r.houses, `${seed}: its one criminal house (non-vacuity)`).toEqual(['Smuggling waypoint']);
      expect(r.criminal, seed).toEqual(criminal);
      expect(r.flag, seed).toBe(false);
      expect(r.stability, seed).toBe(stability);
      expect(r.safetyLabel, seed).toBe(safetyLabel);
      expect(r.crimeTypes, seed).toEqual(crimeTypes);
      expect(r.court, seed).toEqual([]);
    });
    expectNoSeedFailures(failures, 'a waypoint alone raises no criminal governance');
  });

  test('a town with a criminal power and its gangs: the flag stands, and its court with it', () => {
    const failures = collectSeedFailures(BORNE, ([seed, size]) => {
      const r = readOf(birth(seed, size));
      expect(r.criminal.length, seed).toBeGreaterThan(0);
      expect(r.flag, seed).toBe(true);
      expect(r.crimeTypes, seed).toContain('Criminal governance');
      expect(r.court.length, seed).toBeGreaterThan(0);
    });
    expectNoSeedFailures(failures, 'the flag stands where a criminal power bears it');
  });
});
