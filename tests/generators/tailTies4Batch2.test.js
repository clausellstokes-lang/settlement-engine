/**
 * tests/generators/tailTies4Batch2.test.js — TAIL-TIES-4 batch 2 (the chair's ruling (T19) of 2026-11-15, vetoable by the owner):
 * THE ROLE-BASED TIE LINES, decided (B). A tie of `npcData.js :: STRESS_ECONOMIC_EFFECTS` names its military end by the
 * archetype's category alone, and no leaf in the tree tells that card's office from its house (the defence buckets,
 * `defenseInstitutionBuckets.js :: partitionDefenseInstitutions`, class a Warden's Lodge, Hired blades and a Free company
 * hall in no bucket and a castellan's Citadel as walls), so the lines of mil_crim_corruption, mil_crim_suppression and
 * econ_mil_contract that gave that card arrests, patrols, raids, warrants, a watch, a superior or a hired company are reworded
 * to what any card under arms bears (its people, where they go, whom they leave alone): for the owner's veto. No tie is
 * re-drawn: the archetype, the target and the drawn index stand, so the same tie prints the reworded line.
 * NOT pairs: each printed at 2f2f9f12d (the 720 census) on a card whose house holds no such office (named).
 * INSTEAD: the reworded line prints on the same tie. KEEP: a line of the same archetype, unchanged, still prints.
 *
 * @enforced-by npx vitest run tests/generators/tailTies4Batch2.test.js
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-city-17 -> r2r-city-13, r2r-city-13 -> r2r-city-76, r2r-city-76 -> r2r-city-80, r2r-city-19 -> r2r-city-16, r2r-city-33 -> r2r-city-30, r2r-city-14 -> r2r-city-25, r2r-city-35 -> r2r-city-7, r2r-city-40 -> r2r-city-52, r2r-metropolis-193 -> r2r-metropolis-13, r2r-city-585 -> r2r-city-13, r2r-town-39 -> r2r-town-45, r2r-metropolis-25 -> r2r-metropolis-12

// RE-KEYED 2026-12-23 (RUN 17; the forge's figures were set for the opening: 3d53e4737e what stands where, 3d544685b9 how a place is ruled): the lowest seed of the same family that shows the row by itself, searched over 400: r2r-city-49 -> 249 (its two rows), 30 -> 112, 25 -> 20, 26 -> 30, 46 -> 68, r2r-town-44 -> 142, r2r-metropolis-47 -> 133 (its two rows), r2s-famine-city-119 -> 25 (its two rows; the house changed: no famine city of 400 draws them on Hired blades, the lowest draws both on its Gladiatorial school); KEEP r2r-town-45 -> 145, r2r-metropolis-25 -> 30
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** The reader's births (`births.mjs :: cfgFor`), verbatim. @param {string} seed @returns {any} */
const born = (seed) => {
  const r2r = /^r2r-(\w+)-\d+$/.exec(seed);
  if (r2r) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: r2r[1] }), null, { seed, customContent: {} });
  const r2s = /^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/.exec(seed); // the census's r2s arm (seedcfg.mjs), verbatim
  if (r2s) return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [r2s[1]], selectedStressesRandom: false, settType: r2s[2] }), null, { seed, customContent: {} });
  const m = /** @type {RegExpExecArray} */ (/^rr3-(thorp|hamlet|village|town|city|metropolis)-([a-z_+]+)-([a-z_]+)-\d+$/.exec(seed));
  const route = m[3] === 'rand' ? {} : { tradeRouteAccess: m[3] };
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...route, settType: m[1], selectedStressesRandom: false, selectedStresses: m[2] === 'calm' ? [] : m[2].split('+'), _randomizePriorities: true }), null, { seed, customContent: {} });
};

/** @type {Map<string, any>} */ const births = new Map();
const of = (/** @type {string} */ seed) => { if (!births.has(seed)) births.set(seed, born(seed)); return births.get(seed); };
/** every tie's text in the town @param {string} seed @returns {string[]} */
const ties = (seed) => (of(seed).relationships || []).map((/** @type {any} */ r) => `${r.description || ''} ${r.tension || ''}`);

// RE-PICKED 2026-12-23 (every major power for every settlement, 81215189b0, re-deals the ties): the lowest seed of the same family whose
// tie prints the reworded line with its military end the named house: city-80 -> 49 (the Mercenary quarter's two) and 97, city-16 -> 146,
// city-7 -> 46, city-52 -> 234, metropolis-13 -> 47, city-13 -> 72 and 220, KEEP metropolis-12 -> 25 and city-16 -> 0. Three houses changed
// because no town of the family draws the line on the old one: town-295's Warden's Lodge (700 towns) -> town-44's Barracks,
// insurgency-city-6's Town watch (480) -> 81's Mercenary quarter, famine-city-347's Garrison (500) -> 119's Hired blades
/** [seed, the old line, the house of the card it named, the reworded line on the same tie] */
const NOT = [
  ['r2r-city-249', 'in exchange for patrol schedules and advance notice of raids', 'Mercenary quarter', "people will be, and when. Both maintain"],
  ['r2r-city-146', "arrest record looks good because", "Veteran's lodge", "crew is working, and"],
  // RE-PICKED BY IDENTITY (FAITH-CURE D-4, the fifteenth chair's floor ruling of 2026-12-05: the council's rolled seats re-dealt the
  // ties): r2r-city-24's Citadel tie no longer draws the line; the lowest r2r-city whose tie draws it with its military end the
  // Citadel is city-33.
  ['r2r-city-112', 'keeps certain doors unwatched in return', 'Citadel', "looks the other way when"],
  ['r2r-city-20', 'are never searched on', 'Hired blades', 'are never troubled by anyone who answers to'],
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-city-45's and r2r-city-1's ties lit draw other lines; the lowest r2r-city whose tie draws each reworded
  // line is city-20 (20 23 26 59 80 87 of 200) and city-35 (35 39 40 42 64 73 of 200), the house the one its military end holds
  // RE-PICKED (CULTURE-TRUE 127, 127-16): r2r-city-20 is governed by "High Temple Council", the renamed government whose towns
  // U6b re-deals (the chair's 127-11), and its watch's tie now draws another line; the lowest r2r-city whose tie draws the
  // reworded line with its military end the Professional city watch is city-26 (23 and 59 hold it on other houses)
  ['r2r-city-30', 'needs a prisoner released', 'Professional city watch', 'needs a blind eye,'],
  ['r2r-city-97', 'commands the patrols and', "Veteran's lodge", "people go, and"],
  ['r2r-city-249', 'awkward questions about how few arrests are made', 'Mercenary quarter', "people never meet any trouble"],
  ['r2r-town-142', 'arrest records against the coin', 'Barracks', 'against what'],
  ['r2r-city-68', 'is fought in raids, informants, and paperwork', 'Professional city watch', 'is fought with informants, threats and favours called in'],
  // RE-PICKED (point 117, ruling 117-1, 2026-11-25): r2r-city-39 and r2r-metropolis-12 are desert places, and under the close's
  // B1(i) their births re-deal their houses and ties (city-39 loses six houses, metropolis-12 two), so the ties no longer draw
  // these lines. The lowest r2r-city whose mil_crim_suppression tie draws "Someone among" with its military end the Garrison
  // is city-40 (35 and 42 are a watch's); the lowest r2r-metropolis whose tie draws variant 7's two lines with its military
  // end the Citadel (its castellan) is metropolis-193 (no lower carrier's tie names the castellan).
  ['r2r-city-234', "command reports to", 'Garrison', "Someone among"],
  ['r2r-metropolis-133', 'operation street by street', 'Citadel', "operation out street by street"],
  ['r2r-metropolis-133', 'ordered to stand down against', 'Citadel', 'cannot refuse. Nobody has said why.'],
  // 2026-12-22: no r2s-wartime-town of 500 draws this contract's two lines today; the lowest city under an insurgency does
  ['r2s-insurgency-city-81', "company after the last caravan was lost", 'Mercenary quarter', "people after the last caravan was lost"],
  ['r2s-insurgency-city-81', "company under the watch's command", 'Mercenary quarter', "people answerable to the council alone"],
  // RE-PICKED BY A WIDER SEARCH (ruling 117-3, point 117, 2026-11-25): r2s-famine-city-1 (a desert town) under B1(i) no
  // longer seats the furrier whose Garrison contract (econ_mil_contract, line 5) drew these lines; searching r2s-famine-city
  // in order, the first place whose Garrison tie draws them is r2s-famine-city-347 (875 Garrison ties seen in 0 to 347).
  ['r2s-famine-city-25', "colours on the road", 'Gladiatorial school', "colours and take"],
  ['r2s-famine-city-25', "company was killed protecting", 'Gladiatorial school', "people was killed protecting"],
  // RE-PICKED BY IDENTITY (FAITH-CURE D-4, as above): r2r-city-13's ties no longer draw these lines; searching r2r-city in order,
  // the first place whose Garrison tie and whose city watch's tie draw them is r2r-city-585 (the pair in one town, as city-13 held it).
  ['r2r-city-72', 'company has taken on a second client', 'Garrison', 'has learned who.'],
  ['r2r-city-220', 'company guards', 'Professional city watch', "people guard"],
];
/** the re-keyed towns whose tie's military end is asserted first: the house the row names holds an end of it */
const REKEYED = new Set(['r2r-city-249', 'r2r-city-112', 'r2r-city-20', 'r2r-city-30', 'r2r-city-68', 'r2r-town-142', 'r2r-metropolis-133', 'r2s-famine-city-25']);
/** [seed, a line of the same archetype, unchanged] */
// RE-PICKED (point 117, ruling 117-1, 2026-11-25): r2r-metropolis-12 (a desert place, re-dealt under B1(i)) no longer draws
// econ_mil_contract's line 0; the lowest r2r-metropolis that draws it is metropolis-25.
const KEEP = [
  ['r2r-town-145', 'has made dismantling'], ['r2r-metropolis-30', 'The contract is up for renewal'], ['r2r-city-0', 'silver pays for the favour'],
];

describe('TAIL-TIES-4 batch 2: a tie gives its military end no office its house does not hold (T19, decided (B))', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  it('NOT: the line that gave the card an office no longer prints; INSTEAD: the same tie prints the reworded line', () => {
    const failures = collectSeedFailures(NOT, ([seed, old, house, now]) => {
      if (REKEYED.has(seed)) {
        const ends = (of(seed).relationships || []).filter((/** @type {any} */ r) => `${r.description || ''} ${r.tension || ''}`.includes(now)).flatMap((/** @type {any} */ r) => [r.from, r.to]);
        const houses = (of(seed).npcs || []).filter((/** @type {any} */ n) => ends.includes(n.id)).map((/** @type {any} */ n) => n.institution?.key);
        expect(houses, `premise: ${seed}: the tie's military end is the ${house}`).toContain(house);
      }
      expect(ties(seed).filter((t) => t.includes(old)), `${seed}: ${old} (${house})`).toEqual([]);
      expect(ties(seed).some((t) => t.includes(now)), `${seed}: instead, ${now}`).toBe(true);
    });
    expectNoSeedFailures(failures, 'NOT: every old office line is gone and its tie prints the reworded line');
  });

  it('KEEP: the archetype\'s unchanged lines still print', () => {
    const failures = collectSeedFailures(KEEP, ([seed, line]) => {
      expect(ties(seed).some((t) => t.includes(line)), `${seed}: ${line}`).toBe(true);
    });
    expectNoSeedFailures(failures, "KEEP: every archetype's unchanged line still prints");
  });
});
