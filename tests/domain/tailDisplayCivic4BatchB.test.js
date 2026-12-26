/**
 * TAIL-DISPLAY-CIVIC-4 · batch B (the chair's rulings V8 and V10 of 2026-11-15 04:00 UTC; each vetoable by the owner;
 * V9, one food ledger, was withdrawn by the chair's ruling V12 and is not built here):
 *  - V8 THE CRIME'S HEAD: "lacks a single controlling authority" beside one criminal power whose first seat is a person of
 *    the roster: the note says the power answers to one head and rival gangs contest its ground.
 *  - V10 two narrower safety lines: the smuggling hook whose load "arrives" took a twin under a siege (SIEGE 1: no longer); "organized
 *    crime has a limited foothold" where no criminal house stands reads "has found no foothold".
 * Births of the census's own seeds (CENSUS-3 seedcfg.mjs :: cfgFor); every cured pair red at 6cf555801, kept pairs green.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { deriveCriminalStructure } from '../../src/domain/display/defenseDisplay.js';

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true,
  selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** @param {string} seed the census's seed: r2r-<size>-<n> or r2s-<stress>-<size>-<n> */
const cfgFor = (seed) => {
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  if (s) return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [s[1]], selectedStressesRandom: false, settType: s[2] });
  return birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: seed.split('-')[1] });
};
/** @type {Map<string, any>} */
const TOWN = new Map();
/** @param {string} seed @returns {string} every text this batch cures, joined */
const textOf = (seed) => {
  const s = TOWN.get(seed); const sp = s?.economicState?.safetyProfile || {};
  return [deriveCriminalStructure(s)?.note ?? '', sp.safetyDesc ?? '', ...(sp.plotHooks || []).map(String)].join('\n');
};

// [seed, what must not print, what prints instead]
const CURED = [
  // RE-AIMED 2026-12-23 (51275a65a2 and 59e25f41d9: Organized Crime is held down there, beside the power a crisis raised): was r2r-city-3; the lowest r2r-city that draws it is -33
  // RE-KEYED 2026-12-23 (3d53e4737e, 3d544685b9): was -33, where no such note is drawn now; -74 is the lowest r2r-city that draws it
  // ROUND 2 (2026-12-25): the gangs of -74 back Organized Crime, so they are no rivals of it
  ['r2r-city-74', 'but rival gangs contest its ground', 'Organized Crime answers to one head and holds routes and territories.'],
  // the siege's twin LEFT with SIEGE 1 (the owner's word of 02:36 UTC on 2026-12-22, a siege does not stop smuggling): the same town's line is held under KEPT
  // RE-AIMED 2026-12-25 (three rows): old "Petty theft is the primary risk; organized crime ...", new the first half each town draws now, by ddf88cd57e (safety in small places, more ways to say it)
  ['r2r-thorp-2', 'organized crime has a limited foothold', 'A cut purse or an empty shelf is the usual complaint; organized crime has found no foothold.'], // RE-KEYED 2026-12-23 (d2c40b09df, safe or dangerous): was r2r-thorp-12, which is safer now
];
// [seed, a true sibling that must still print]
const KEPT = [
  ['r2r-city-5', 'but nobody rules them all'], // RE-KEYED 2026-12-23 (3d544685b9): was city-15, which holds one criminal power now; two criminal powers; RE-AIMED 2026-12-22 (the grid's law): were city-15 above and city-5 here
  // RE-KEYED 2026-12-23 (d2c40b09df): was r2r-town-18, which draws the family's other hook now
  ['r2r-town-33', 'Someone wants to know what it is before it arrives.'], // no siege
  // RE-AIMED (SIEGE 1; the owner's word of 02:36 UTC on 2026-12-22): a siege does not stop smuggling, so the line stands as drawn
  ['r2s-under_siege-metropolis-0', 'Someone wants to know what it is before it arrives.'],
  ['r2r-town-33', 'Petty theft is the main worry; organized crime has a limited foothold.'], // a criminal house stands
  // RE-KEYED 2026-12-23 (d2c40b09df, safe or dangerous): was -58, which is safer now; -107 is the lowest whose only criminal house is its gambling halls
  // RE-KEYED 2026-12-25: was -107, which keeps no criminal house now; -184 is the lowest again
  ['r2r-city-184', 'What people lose, they lose to petty thieves; organized crime has a limited foothold.'], // gambling halls (the Defense tab: semi-organized)
];

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...CURED, ...KEPT].map((r) => r[0]))) {
    TOWN.set(seed, generateSettlementPipeline(cfgFor(seed), null, { seed, customContent: {} }));
  }
}, 900000);

describe('batch B: the crime\'s head, two safety lines', () => {
  test('<seed>: "<gone>" does not print; "<instead>" does (every CURED row)', () => {
    expectNoSeedFailures(collectSeedFailures(CURED, ([seed, gone, instead]) => {
      const t = textOf(seed);
      expectAbsentWithAnchor(t, gone, instead, seed);
    }), 'V8/V10: each cured line takes its twin');
  });
  test('<seed> keeps "<kept>" (every KEPT row)', () => {
    expectNoSeedFailures(collectSeedFailures(KEPT, ([seed, kept]) => {
      expect(textOf(seed), `${seed} keeps "${kept}"`).toContain(kept);
    }), 'V8/V10: each true sibling still prints');
  });
});
