/**
 * bar3PowersLines.test.js — BAR3-POWERS batch 1 (REVIEW-BAR-3 C9941, C11669, C45570, C27440, C36418; the wide read C5398,
 * C21481, C51168; the chair's direction P3, vetoable by the owner), on births: A POWER'S LINE CLAIMS NO MORE THAN ITS OWN
 * STRENGTH, ITS FUNDING, ITS ROSTER, ITS RELATION ROW AND ITS FAMINE'S FAILED SOURCE BEAR.
 *   - the wartime military line names no rank ("a primary power centre" beside a Minor power): reworded, every town;
 *   - "Undermanned and underfunded" only where the funding gate is under 1 and no war is on: each state takes its twin;
 *   - the Ecclesiastical Council's line names no "elected aldermen" the roster lacks;
 *   - the rank-1 "in the shadow of" line claims no grudge beside a relation row that says the pair needs each other;
 *   - the levy boycott takes its twin beside the seat's settled relation row with the merchants;
 *   - the famine's "last harvest" takes the failed source's own word where that source is not the harvest;
 *   - a bargain relation ("each props up the other", "each needs the other") names the quarrel beside a conflict of the
 *     pair at ANY intensity (TAIL-POWERS-B-4 did HIGH only);
 *   - (page only, C31100) under an occupation the hall's tense consequence takes the occupiers' approval, not a bargain.
 * Every REFUSED pair asserts what prints instead; every KEEP pair is a true sibling that must still print.
 * RED AT THE BASE (9e29811b6): every refused pair; the KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { governanceAccountOf } from '../../src/domain/display/governanceAccount.js';
import { FAILED_SOURCE_WORDS } from '../../src/generators/economy/foodBalance.js'; // the famine line's words, computed (proseDrawnAnchors)
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): born under law 2, as here, the lowest seed of the same family of 200 that holds the row's own rule: r2s-wartime-town-1 -> 0, r2r-village-8 -> 6 (its seat~guard row symbiotic), r2r-town-2 -> 4, r2r-town-1 -> 54 (the same relation row of the seat and the faith, now under a Feudal Appointee: no town of 200 seats an Arcane Council at odds with Religion), r2s-occupied-hamlet-1 -> 2, r2r-town-79 -> 86
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-town-34 -> r2r-town-79

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shapes (r2r-<size>-n; r2s-<stress>-<size>-n) @param {string} seed */
function born(seed) {
  const r = seed.match(/^r2r-(\w+)-\d+$/);
  const s = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  if (!r && !s) throw new Error(`no shape for ${seed}`);
  const cfg = r ? { ...DEFAULT_CONFIG, ...DIALS, settType: r[1] } : { ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [s?.[1]], selectedStressesRandom: false, settType: s?.[2] };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
}

/** @param {any} t @param {RegExp} name */
const descOf = (t, name) => (t.powerStructure?.factions || []).filter((/** @type {any} */ f) => name.test(String(f.faction))).map((/** @type {any} */ f) => String(f.desc || '')).join(' | ');
/** @param {any} t */
const conflictOf = (t) => String(t.powerStructure?.recentConflict || '');
/** @param {any} t @param {string} a @param {string} b */
const relationOf = (t, a, b) => String((t.powerStructure?.factionRelationships || []).find((/** @type {any} */ x) => Array.isArray(x.pair) && x.pair.includes(a) && x.pair.includes(b))?.narrative || '');

/** the Power tab's governance paragraph (page only) @param {any} t */
const accountOf = (t) => String(governanceAccountOf(t)?.text || '');

/** [row, town, what is read, the refused words, what prints instead] */
const REFUSED = /** @type {Array<[string, string, (t: any) => string, string, string]>} */ ([
  ['C9941', 'r2s-wartime-town-0', (t) => descOf(t, /military|guard/i), 'into a primary power centre', 'In wartime the military serves the war first'],
  ['C9941', 'r2s-wartime-metropolis-2', (t) => descOf(t, /military|guard/i), 'into a primary power centre', 'In wartime the military serves the war first'],
  ['C11669', 'r2r-town-47', (t) => descOf(t, /military|guard/i), 'Undermanned and underfunded', 'Small for a place of this size; it cannot enforce the law everywhere at once.'],
  ['C11669', 'r2s-wartime-town-0', (t) => descOf(t, /military|guard/i), 'Undermanned and underfunded', 'Kept small before the war, and the war has put more on it than it was built to carry.'],
  ['C5398', 'r2r-city-36', (t) => descOf(t, /High Temple Council/), /* CULTURE-TRUE 127 (U6b, 127-11): the Ecclesiastical Council is born the High Temple Council */ 'alongside elected aldermen', 'Senior clergy hold effective civic authority through the council'],
  // RE-PICKED BY THE PREMISE (the flip, 2026-11-23, CLOSE-5 F-SEAT, CLOSE-5's ruling: a PREMISE): r2r-village-46's military
  // stands on the far-behind rung lit; r2r-village-8 is the lowest r2r-village of 200 lit holding the case by its own
  // predicate (the ladder's shadow rung, `power/factionStanding.js`: the military at rank 1 under a governing first power,
  // the gap over 6 and at most 14, neither the seat's holder apart nor its contested challenger), never the line's words;
  // its seat~guard row is symbiotic, the bargain C45570 reads (was r2r-village-46)
  ['C45570', 'r2r-village-6', (t) => descOf(t, /military|guard/i), 'they are waiting for a chance to push back', ', close enough to matter and too far behind to lead.'],
  ['C27440', 'r2r-town-4', conflictOf, 'The merchants have stopped attending the sessions.', 'The merchants have argued against every one of them, and nothing has been settled yet.'],
  ['C36418', 'r2r-hamlet-28', conflictOf, 'The last harvest failed badly.', `The ${FAILED_SOURCE_WORDS.fish} failed badly this year.`],
  ['C36418', 'r2s-famine-thorp-1', conflictOf, 'The last harvest failed badly.', `The ${FAILED_SOURCE_WORDS.livestock} failed badly this year.`],
  // RE-PICKED 2026-12-25 (the people of a conflict, the ranks): was town-54, whose Religion is stronger than the seat now; the lowest of its family that holds the row
  ['C21481', 'r2r-town-13', (t) => relationOf(t, 'Feudal Appointee', 'Religion'), 'Each props up the other.', 'but the two are now at odds over'],
  // the bargain may still be told, but it does not END the row: the quarrel follows it (' ‖' marks the row's end)
  ['C31100', 'r2s-occupied-hamlet-2', accountOf, 'Nothing large is settled in the hall without bargaining', 'Nothing large is settled in the hall until the occupiers have approved it.'],
  // RE-PICKED BY THE PREMISE (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal town-9's quarrels (its seat's
  // one quarrel is now with the Merchants, none with the Military); r2r-town-34 is the lowest r2r-town of 200 whose bargain row
  // "both are stronger for it" stands beside a conflict of its pair BELOW HIGH (the Guild Council ~ the Military, moderate)
  // RE-PICKED 2026-12-25 likewise: was town-86 and its Guild Council, whose two are at odds no more
  ['C51168', 'r2r-town-7', (t) => `${relationOf(t, 'Council of Notables', 'Military')} ‖`, 'and both are stronger for it. ‖', 'Even so, the two are now at odds over'],
]);
/** KEEP: [row, town, what is read, the true sibling that still prints] */
const KEEP = /** @type {Array<[string, string, (t: any) => string, string]>} */ ([
  ['C11669', 'r2s-monster_pressure-town-0', (t) => descOf(t, /military|guard/i), 'Undermanned and underfunded; it enforces the law when it has the people to spare.'],
  ['C27440', 'r2r-town-20', conflictOf, 'The merchants have stopped attending the sessions.'],
  ['C36418', 'r2s-famine-village-0', conflictOf, 'The last harvest failed badly.'],
  ['C31100', 'r2r-city-10', accountOf, 'Before anything large is settled, the hall has to bargain with them.'], // point 124: the same clause, in the arrangement the town's id draws
  ['C21481', 'r2r-village-7', (t) => relationOf(t, 'Elder Council', 'Religion'), 'Each props up the other.'],
]);

/** @type {Record<string, any>} */
const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...REFUSED.map((r) => r[1]), ...KEEP.map((r) => r[1])])) towns[seed] = born(seed);
}, 900000);

describe('BAR3-POWERS · a power line claims no more than the record bears (P3)', () => {
  for (const [row, seed, read, refused, instead] of REFUSED) {
    it(`${row} ${seed}: "${refused}" refused; "${instead}" prints instead`, () => {
      const said = read(towns[seed]);
      expect(said).toContain(instead);
      expect(said.includes(refused)).toBe(false);
    });
  }
  for (const [row, seed, read, kept] of KEEP) {
    it(`KEEP ${row} ${seed}: "${kept}" still prints`, () => {
      expect(read(towns[seed])).toContain(kept);
    });
  }
});
