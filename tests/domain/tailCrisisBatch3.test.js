/**
 * TAIL-CRISIS batch 3 (READ-ALL, 2026-11-14; the seat TAIL-CRISIS-2): THE CAST HOOK SAYS ITS REASON OF THE HOLDER, AND A POWER
 * BY ITS PROSE FORM (`domain/crisis/crisisHooks.js :: castSentenceOf, holderWords, loserClause`). One collected test on
 * births of the census's own seeds (CENSUS-3 seedcfg.mjs, the r2r-/r2s- arms, copied): each FALSE pair is a (seed, words)
 * the town printed at 9c07f7461 and must not print now, with what prints in its place; each KEEP pair a true sibling.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { crisisHooksOf } from '../../src/domain/crisis/crisisHooks.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

const SIZE = '(thorp|hamlet|village|town|city|metropolis)';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** @type {Map<string, any>} */
const born = new Map();
/** @type {(seed: string) => any} */
let birth;

beforeAll(async () => {
  const { birthConfig, loadGenerationLawPayloads } = await import('../../src/domain/density/densityCreateBoundary.js');
  const { DEFAULT_CONFIG } = await import('../../src/store/configSlice.js');
  const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
  await loadGenerationLawPayloads();
  birth = (seed) => {
    if (born.has(seed)) return born.get(seed);
    let m = seed.match(new RegExp(`^r2r-${SIZE}-(\\d+)$`));
    let cfg;
    if (m) cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] });
    else {
      m = seed.match(new RegExp(`^r2s-(\\w+)-${SIZE}-(\\d+)$`));
      if (!m) throw new Error(`no configuration for ${seed}`);
      cfg = birthConfig({ ...DEFAULT_CONFIG, ...DIALS, selectedStresses: [m[1]], selectedStressesRandom: false, settType: m[2] });
    }
    if (OLDER_LAW.has(seed)) cfg = { ...cfg, _seatLawVersion: 2 };
    const s = generateSettlementPipeline(cfg, null, { seed, customContent: {} });
    born.set(seed, s);
    return s;
  };
}, 120000);

/** @param {any} s */
const hooks = (s) => [].concat(s.stress || []).filter(Boolean).flatMap((e) => crisisHooksOf(s, e).map((h) => h.text)).join(' ');

/** Rows whose rule belongs to the seat law before the grid's (a crisis's own body under its old name): each is born under it. */
const OLDER_LAW = new Set(['r2r-hamlet-4']);

/** [seed, words that must NOT print, what prints in their place] (READ-ALL row ids) */
const FALSE = [
  // RE-AIMED 2026-12-23 (how a place is ruled, set for the opening, 3d544685b9), each the lowest of its family that prints the line: r2s-indebted-city-2 -> -30
  // (its seat was the archmage's), r2r-thorp-22 -> -25 (its insurgency turns on another), r2r-hamlet-35 -> -4 (its bloc no longer outweighs the seat)
  // RE-AIMED 2026-12-22 (the grid's law): a council that governs is no power, so the holder is "of the Elders" or "of the Officials"; the seeds are the lowest of each family that take the clause
  // RE-AIMED 2026-12-14 by NAME FORMS BUILD 9: the Norse-inspired row (N-132 point 1) names the same holder anew (was Eir Ragnarsson)
  // RE-KEYED 2026-12-25: thorp-1 -> thorp-0, why: its shepherd is of the Merchants too since befb22eda6 (the ranks), and the hook says that of her; the lowest of its family that takes the clause
  ['r2s-indebted-thorp-0', 'come to terms: holds the seat.', 'Aunaka of the Elders, who holds the seat, is the one who would come to terms.'], // 11595; RE-AIMED 2026-12-22 (the grid's law): the council is the power Elders; the same holder, named by the grown pools
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-recently_betrayed-thorp-2 lit aims the betrayal at its holder
  // with no dispute clause ("..., who holds the seat."); the lowest r2s-recently_betrayed-thorp whose hook takes the clause
  // is thorp-0 (0 7 8 9 10 12 of 200), the row's own line restored
  ['r2s-recently_betrayed-thorp-1', 'Elders: holds the seat', 'of the Elders, who holds the seat, and the right to it is already in dispute.'], // 11549
  // SET TO THE NEW TRUTH 2026-12-25 (R1 CRISIS, class 7: the power the crisis raised stirs it): both revolts are stirred by one of the Rebels, whom the hook names before the seat
  ['r2s-slave_revolt-thorp-4', 'Elders: holds the seat', 'of the Rebels, who speaks for a power that the crisis brought forward, is stirring it.'], // 11671
  // RE-KEYED 2026-12-25 (R1 CRISIS, class 7): thorp-0 -> thorp-7, the lowest of its family that takes the clause
  ['r2s-religious_conversion-thorp-7', 'Elders: holds the seat', 'of the Elders, who holds the seat, and the right to it is already in dispute.'], // 11569
  ['r2s-slave_revolt-thorp-2', 'Elders: holds the seat', 'of the Rebels, who speaks for a power that the crisis brought forward, is stirring it.'], // 11668
  // RE-KEYED 2026-12-25: city-30 -> city-2, why: the treater of 30 is of the Arcane since ad7bff3717 (the people of a conflict, the ranks); the lowest of its family whose holder is of the Officials
  ['r2s-indebted-city-2', 'come to terms: holds the seat.', 'of the Officials, who holds the seat, is the one who would come to terms.'], // B11049
  ['r2r-thorp-25', 'Elders: holds the seat', 'it is aimed at Tlacoton of the Elders, who holds the seat, and the right to it is already in dispute.'], // B11090
  ['r2r-hamlet-4', 'of The Independent Bloc, who already carries more weight', 'of the Independent Bloc, who speaks for a power that the crisis brought forward, is stirring it.'], // batch 3's inheritor read: the power's standing, not the person's; R1 CRISIS, class 7: the split itself raised the bloc
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-insurgency-town-0 lit turns its insurgency on the town hall
  // ("whoever wins it over decides how the insurgency goes"); the lowest r2s-insurgency-town whose hook names the Guard as the loser is
  // town-33 (33 75 102 103 104 124 of 200), the row's own line restored
  // RE-AIMED 2026-12-21 (the chair's ruling: a simpler name in a sentence takes its article): the town born now names
  // its guard power "Military", so the row's old words ("Military/Guard loses most") no longer travel; the wrong form
  // of the new name is the bare "Military loses most", and "the Military loses most" prints in its place
  ['r2s-insurgency-town-7', 'gives way, Military loses most', 'if it gives way, the Military loses most, because its own people feel the crisis first.'], // 20875
];

/** [seed, a true sibling that must still print] */
const KEEP = [
  // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands): was r2r-thorp-5; the lowest r2r-thorp that prints it is -86
  ['r2r-thorp-86', 'holds the key to it: nobody here could, so this one stepped in for the crisis.'], // a clause reason keeps its colon
  // RE-PINNED 2026-12-14 (NAME FORMS BUILD 10, a name pin signed by the seat, N-96 (a)): the same line, its holder named by the
  // Latin-inspired row (was Lepidus Brutus)
  // RE-AIMED 2026-12-22 (the grid's law): the occupier's power is "The Occupiers" (were r2r-thorp-1 and the Occupation Authority)
  // RE-AIMED 2026-12-23 (the forge's figures set for the opening): the same thorp, its occupiers' first is another person (was Swanahilt)
  ['r2s-occupied-thorp-0', "the occupier's orders come through Gozfrid of the Occupiers."], // a clause that says its reason
];

describe('TAIL-CRISIS batch 3: the cast hook says its reason of the holder', () => {
  it('no FALSE words print, and the line the record bears prints in their place', () => {
    const failures = collectSeedFailures(FALSE, ([seed, gone, instead]) => {
      const text = hooks(birth(seed));
      expectAbsentWithAnchor(text, gone, instead, seed);
    });
    expectNoSeedFailures(failures, 'a FALSE phrase printed, or the line in its place did not');
  }, 300000);
  it('every KEEP sibling still prints', () => {
    const failures = collectSeedFailures(KEEP, ([seed, kept]) => {
      expect(hooks(birth(seed)), seed).toContain(kept);
    });
    expectNoSeedFailures(failures, 'a KEEP sibling no longer prints');
  }, 300000);
});
