/**
 * bar2People2Trade.test.js — BAR2-PEOPLE-2 (REVIEW-BAR-2, the TIES worklist, C18001 and C15449; the chair's rulings PP3,
 * PP3a and PP3b of 2026-11-15, vetoable by the owner), on births:
 *   A RIVALRY LINE THAT CLAIMS A PRESENT SHARED TRADE ("bid for the same contracts"; "Every client <A> wins is one <B>
 *   lost"; the gloss "are rivals in the same line of work") prints only where the pair shares a trade (one house family,
 *   or one category that is not the catch-all `other`: `npcData.js :: pairSharesTrade`); elsewhere THE DESCRIPTION'S TEXT
 *   TAKES ITS TWIN. THE DRAW IS NOT MOVED: the same index for the same pair, so the tension line beside it still prints;
 *   a line of a shared PAST ("trained together") keeps its text for a pair of one work (2026-12-25; for any pair before).
 * RED AT THE BASE (923f2b159): every refused pair; KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
// RE-KEYED 2026-12-23 (RUN 14; the forge's figures were set for the opening, and every seed deals another settlement): each to the lowest of its family that prints the row's own line: r2r-hamlet-1 -> 4 (the tables), r2r-hamlet-19 -> 1, r2r-village-166 -> r2r-hamlet-20 (no r2r-village of 400 prints the line; the next family of this file), r2r-town-54 -> 101, r2r-hamlet-27 -> 12, r2r-hamlet-40 -> 4, r2r-hamlet-4 -> 1 (the proposals)
// RE-PICKED 2026-12-23 (a Headwoman's Authority is one ruler, 12c018d093; every major power for every settlement, 81215189b0): the lowest seed of the same family that holds the row's own rule: r2r-hamlet-56 -> r2r-hamlet-19 (hamlet-1 holds the first row), r2r-village-285 -> r2r-village-166, r2r-town-6 -> r2r-town-53, r2r-hamlet-6 -> r2r-hamlet-27, r2r-hamlet-69 -> r2r-hamlet-4 (hamlet-3 holds the second row)

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shape (r2r-) @param {string} seed */
function born(seed) {
  const m = seed.match(/^r2r-(\w+)-\d+$/);
  if (!m) throw new Error(`no shape for ${seed}`);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
}

/** [town, the line that must not print (the pair shares no trade), its twin that prints in its place] */
const ROWS = /** @type {Array<[string, string, string]>} */ ([
  // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): the lowest r2r-hamlet that prints it (was r2r-hamlet-4, Bekele and Matewos)
  ['r2r-hamlet-1', 'Isidor Miroslavov and Egor Tverdislavov bid for the same contracts', 'Isidor Miroslavov and Egor Tverdislavov want the same things from the same people.'],
  ['r2r-hamlet-3', 'Every client Dietmar wins is one that Egilbert Sigimars has lost', 'Every friend Dietmar wins is one that Egilbert Sigimars has lost.'],
  // RE-KEYED BY IDENTITY (DEBT-1, 2026-11-17): r2r-hamlet-20's pair (Kjara Eriksson, Skadi Ragnarsson) is now drawn as allies,
  // so no rivalry line prints there at all; the same claim in a hamlet whose rival pair shares no trade: r2r-hamlet-41
  // RE-PICKED BY THE PREMISE (2026-12-14, NAME FORMS C 5, the twentieth chair's start file C-5 point 2 (a)): r2r-hamlet-41 is
  // Steppe-inspired, a row a later meeting may move; r2r-hamlet-52 is the lowest r2r-hamlet of 0 to 199 of the Germanic-, Norse-
  // or Latin-inspired whose rival pair shares no trade and prints the twin (was r2r-hamlet-41, Kadan Kereit and Mönkhzul Borjigin)
  // RE-AIMED 2026-12-24 (RANKS: the final places re-deal who is tied to whom): the same town on its other pair (was Isidor Miroslavov and Evdokia Vsevolodova)
  ['r2r-hamlet-1', 'Isidor Miroslavov and Egor Tverdislavov are rivals in the same line of work.', 'Isidor Miroslavov and Egor Tverdislavov are rivals, and neither gives the other ground.'],
]);
/** KEEP: [town, a true line that must still print] */
const KEEP = /** @type {Array<[string, string]>} */ ([
  // RE-AIMED BY THE NEW KINDS (TIES 3, the owner's order of 2026-12-21): the lowest r2r-village of 200 that prints the line
  // now (was r2r-village-54, Genji Luo and Xin Ma)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-village-148 on the ties lane)
  // RE-AIMED 2026-12-24 (RANKS: the final places re-deal who is tied to whom): the lowest r2r-hamlet that prints it now (was r2r-hamlet-20, Ása and Thorvör)
  // RE-AIMED 2026-12-25 (the line asks one work of the two, not one kind of card): the lowest r2r-village that prints it; no r2r-hamlet of 400 does (was r2r-hamlet-64, a go-between and a fence)
  ['r2r-village-105', 'Sufyān ibn Bashshār and Jalhama ibn Usāma bid for the same contracts, and each keeps count of what the other wins.'], // the pair shares a trade
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-town-15's rivalry lit no longer draws the shared-trade line; the lowest r2r-town whose rival pair draws it
  // is town-95 (95 125 129 144 151 171 of 200)
  // RE-AIMED BY THE NEW KINDS (TIES 3): the lowest r2r-town of 200 that prints it now is town-13 (was r2r-town-95, Lei Tang and Yang Dong)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-town-13 on the ties lane)
  // RE-AIMED 2026-12-23 (a town one person rules draws no council's tie, `people/ties.js`): the lowest r2r-town of 700 that prints it now (was r2r-town-53, Qulan Bayan and Shirindari of the Ildurgin)
  // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): the lowest r2r-town that prints it (was r2r-town-101)
  // RE-AIMED 2026-12-25 (clients are asked of two of one work): the lowest r2r-town that prints it (was r2r-town-14, a smuggler and a pit boss)
  ['r2r-town-66', 'Every client Motunrayọ Ajikẹ wins is one that Abọsẹde Alakẹ has lost'], // the pair shares a trade
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-33 on the ties lane)
  // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): the lowest r2r-hamlet that prints it (was r2r-hamlet-12)
  // RE-AIMED 2026-12-25 (two who trained together do one work): the lowest r2r-hamlet that prints it (was r2r-hamlet-20, a smuggler and a horse-coper)
  ['r2r-hamlet-283', 'Finna and Hródthjód trained together and have competed ever since.'], // a shared past: two of one work
  // RE-KEYED 2026-12-25 (the towns had moved before the pass over every sentence): the lowest r2r-hamlet that prints it (was r2r-hamlet-4)
  ['r2r-hamlet-1', "Isidor Miroslavov has hired away Egor Tverdislavov's best assistant."], // the draw is not moved: the same index's tension
  // RE-AIMED 2026-12-24 (RANKS: the final places re-deal who is tied to whom): the lowest r2r-hamlet that prints it now (was r2r-hamlet-1, the same two)
  // RE-AIMED 2026-12-25 (R1 TIES: a plan goes before the council from those who sit in it): the same tie at the same index, its second saying
  ['r2r-hamlet-3', 'Dietmar and Egilbert Sigimars will both ask for the same thing this season, and only one of them can have it.'], // likewise
]);

/** @type {Record<string, string>} */
const towns = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...ROWS.map((r) => r[0]), ...KEEP.map((r) => r[0])])) {
    const s = born(seed);
    towns[seed] = JSON.stringify({ relationships: s.relationships, rumour: s.prominentRelationship ?? null });
  }
}, 600000);

describe('BAR2-PEOPLE-2 · a rivalry claims a shared trade only where the pair shares one (PP3, PP3a, PP3b)', () => {
  for (const [seed, refused, instead] of ROWS) {
    it(`${seed}: not "${refused.slice(0, 48)}…"; its twin prints`, () => {
      expectAbsentWithAnchor(towns[seed], refused, instead, `${seed}: the shared-trade claim; its twin in the same slot`);
      expect(towns[seed]).toContain(instead);
    });
  }
  for (const [seed, kept] of KEEP) {
    it(`KEEP ${seed}: "${kept.slice(0, 48)}…" still prints`, () => {
      expect(towns[seed]).toContain(kept);
    });
  }
});
