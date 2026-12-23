/**
 * tests/domain/meritsPlace.test.js: THE MERITS OF RULE READ THE BIRTH'S OWN SCORE (POWER LAW, the chair's ruling of
 * 15:34 UTC on 2026-12-20, point 3). The merits' eligibility reads the score less `merits` AND less `place` (the cut of
 * the ruler's place, laid after the merits), so the page's `meritsOf` on the stored record agrees with the stored
 * `merits` row; the arithmetic of `meritedLegitimacy` stays on the score less `merits` alone. The pair (the merits'
 * tail, then the pass) laid twice equals the pair laid once.
 *
 * The town (RE-AIMED 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): was visitor-village-13, whose merit is
 * not laid on a birth of 50 now; the lowest that shows it with an open power beside its ruler): visitor-village-1 under the fortune law (version 2), a lasting place born at 50 and merited to 60. An open
 * power is raised above its ruler and a second added beside it, by hand, so the ruler stands third and the pass cuts 6: the birth with the cut stands
 * at 44, under the Tolerated cut, while the birth's own score (50) stays above it.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { FORTUNE_LAW_CONFIG_KEY, SIZE_RELATIVE_FORTUNE_LAW_VERSION } from '../../src/domain/fortune/fortuneLaw.js';
import { meritsOf, settleMeritsOfRule } from '../../src/domain/fortune/fortuneMerits.js';
import { legitimacyBandFor, withCaptureRelations } from '../../src/generators/factionDynamics.js';
import { settleStandingToLegitimacy } from '../../src/generators/power/rosterText.js';
import { withRulerPlaceCut } from '../../src/domain/factions/legitimacyPlace.js';
import { rulerPlaceOf } from '../../src/domain/factions/rulerPlace.js';
import { factionArchetype } from '../../src/domain/factionArchetypes.js';
import { governingFactionOf, nameOf } from '../../src/domain/rulingPower.js';

const SEAMS = { bandFor: legitimacyBandFor, recapture: withCaptureRelations, restand: settleStandingToLegitimacy };
const pair = (/** @type {any} */ s) => withRulerPlaceCut(settleMeritsOfRule(s, SEAMS));

/** @type {any} */ let town;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  const seed = 'visitor-village-1';
  // its rule belongs to the seat law before the grid's: one open power stands beside the ruling council
  const config = { ...birthConfig({ ...DEFAULT_CONFIG, settType: 'village', _randomizePriorities: true }), [FORTUNE_LAW_CONFIG_KEY]: SIZE_RELATIVE_FORTUNE_LAW_VERSION, _seatLawVersion: 2 };
  town = generateSettlementPipeline(config, null, { seed, customContent: {} });
  const ruler = governingFactionOf(town);
  const open = town.powerStructure.factions.filter((f) => nameOf(f) !== nameOf(ruler) && f.hidden !== true && factionArchetype(f) !== 'criminal');
  // the village holds one open power beside its ruler: it is raised above the ruler, and a second rival of its kind is
  // added beside it, so the ruler stands third
  open[0].power = Number(ruler.power) + 10;
  town.powerStructure.factions.push({ ...open[0], faction: `${nameOf(open[0])} of the Lower Ward`, power: Number(ruler.power) + 11 });
});

describe('the merits of rule beside the cut of the ruler\'s place', () => {
  test('the town as built: a merit of 10 on a birth of 50, the ruler third', () => {
    const L = town.powerStructure.publicLegitimacy;
    expect(L.score).toBe(60);
    expect(L.breakdown.merits).toBe(10);
    expect(rulerPlaceOf(town)).toBe(3);
  });

  test('after the pair, the page\'s meritsOf agrees with the stored merits row', () => {
    const once = pair(structuredClone(town));
    const L = once.powerStructure.publicLegitimacy;
    expect(L.breakdown.place).toBe(-6);
    expect(L.score).toBe(54);
    expect(L.breakdown.merits).toBe(10);
    expect(meritsOf(once)).toEqual(meritsOf(town));
    expect(meritsOf(once).length).toBeGreaterThan(0);
  });

  test('the pair laid twice equals the pair laid once', () => {
    const once = pair(structuredClone(town));
    const twice = pair(structuredClone(once));
    expect(JSON.stringify(twice)).toBe(JSON.stringify(once));
  });
});
