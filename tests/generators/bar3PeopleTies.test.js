/**
 * bar3PeopleTies.test.js — BAR3-PEOPLE batch 1 (REVIEW-BAR-3 and the wide read, the TIES worklists; the chair's directions
 * P1 and P5 of 2026-11-15, vetoable by the owner), on births:
 *   A VOTE IS CAST ONLY FROM A SEAT (P5: C36622, C27108, C46504): a tie line that gives a card a vote (or the two a vote in
 *   one body) prints only where the roster seats that card (any membership of a power) or seats the two in one power
 *   (`sharedPower.js :: sharesPower`); elsewhere THE LINE TAKES ITS TWIN, the same beat with no vote. A TRADE TAUGHT IS A
 *   TRADE SHARED (C22325): the mentor's "taught them the trade" lines take their twin where the pair shares no trade. THE
 *   CREDITOR MAY HOLD THE SEAT (P1: C31676, C44190): no ruin claimed. THE COUNT AND THE FRIENDSHIP (C13310, C25432): the
 *   tie's one state. UNDER A SIEGE (P1: C4099, C0062, C21976): no carts on the roads, no imports, no coaches leave
 *   (declarations; the 720 hold no siege town that prints them). THE DRAW IS NOT MOVED: the same index for the same pair.
 * RED AT THE BASE (59185b62a): every refused pair; KEEP pairs green before and after.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { STRESS_ECONOMIC_EFFECTS } from '../../src/data/npcData.js';
import { TITLE_LINE_DECLARATIONS } from '../../src/data/people/titleSecretsPresentations.js';
// RE-PICKED 2026-12-23 (a Headwoman's Authority is one ruler, 12c018d093; every major power for every settlement, 81215189b0): the lowest seed of the same family that holds the row's own rule: r2r-village-79 -> r2r-thorp-277 (no r2r-village, r2r-hamlet or r2r-town of 400 prints the twin), r2r-hamlet-301 -> 105, 38 -> 1, 131 -> 130, 21 -> 10, 195 -> 139, 331 -> 9, 139 -> 137, r2r-town-44 -> r2r-town-94
// RE-PICKED 2026-12-23 (DIAL 5: other houses and people, 3d53e4737e; at r2r-hamlet-9 the leaning to one ruler, 3d544685b9; at r2r-thorp-277 another culture, d4c98b156a): the lowest seed of the same family that prints the line: r2r-thorp-277 -> r2r-hamlet-44 (no r2r-thorp or r2r-village of 160 prints the twin), r2r-hamlet-1 -> 52, r2r-thorp-67 -> 9, r2r-hamlet-10 -> 15, r2r-hamlet-143 -> 8, r2r-hamlet-9 -> 68, r2r-town-94 -> 65; r2r-village-3 stands, its pair under another name

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shape (r2r-) @param {string} seed */
function born(seed) {
  const m = seed.match(/^r2r-(\w+)-\d+$/);
  if (!m) throw new Error(`no shape for ${seed}`);
  return generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: m[1] }), null, { seed, customContent: {} });
}

/** [town, the line that must not print, what prints in its place] */
const ROWS = /** @type {Array<[string, string, string]>} */ ([
  ['r2r-hamlet-44', 'Yamazaki Tamayo has asked Yamauchi Kumiko for a vote against', "Yamazaki Tamayo has asked Yamauchi Kumiko for a favour against the hedge wizard's own interests. It is the first payment Yamazaki Tamayo has asked for."], // NAMES-1 (CN2): the second mention a pronoun,
  // RE-PICKED BY THE PREMISE (TIES 1, the owner's order of 2026-12-21: no kind of tie takes more than a quarter of a town's
  // ties): r2r-village-0 and r2r-hamlet-36 each held one kind twice among fewer than eight ties, so the cap re-picks a tie
  // there and the witness tie is no longer dealt. r2r-hamlet-161 and r2r-hamlet-183 are the lowest r2r-hamlet of 200 that
  // print each twin under the cap (was r2r-village-0, Mord Bjarnarson and Dag Magnusson; r2r-hamlet-36, Ghalia al-Jabbar
  // and Ziyad al-Hassan). The claim is the same: the vote line refused, its twin in the same slot.
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-161)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-87 on the ties lane)
  ['r2r-hamlet-105', 'Mulha bint Ghāzī al-Mahmiyya and Zāhida al-Awrā sit on opposite sides of most questions and vote together', 'Mulha bint Ghāzī al-Mahmiyya and Zāhida al-Awrā take opposite sides of most questions and stand together on the few that touch their shared interests.'],
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-183)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-349 on the ties lane)
  ['r2r-hamlet-52', 'Oddkatla Vermundardóttir voted against Ásvé Kolbrandsdóttir on a small matter', 'Oddkatla Vermundardóttir spoke against Ásvé Kolbrandsdóttir on a small matter last week.'],
  // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc, the chair's ruling (a'): a mentor tie is written elder first):
  // Chan Chan (mid-fifties) is the elder of the pair, so both the refused trade line and its twin name Chan Chan first; the
  // pair still shares no trade and the trade claim is still refused (was "Muluc Balam took Chan Chan …", the drawn order)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-14)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-27 on the ties lane)
  ['r2r-hamlet-68', "Vinayasvāminīdevī daughter of Chitraratha took Diddādevī daughter of Prithvīhara in as an apprentice and taught them the trade", "Vinayasvāminīdevī daughter of Chitraratha took Diddādevī daughter of Prithvīhara under their wing early and taught them the customs, the clients, and the names worth knowing."],
  ['r2r-hamlet-130', 'Khristina Glukhareva has fallen on hard times', "Khristina Glukhareva has begun to count the debt Daria owes among the lady's assets, and has had it written down before witnesses."], // NAMES-1 (CN2): two women, the role,
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-thorp-0)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-thorp-160 on the ties lane)
  ['r2r-thorp-9', 'Abda bint Imād has asked Dimām ibn Mulahhab al-Mahmī for a second favour before repaying the first.', 'Abda bint Imād has asked Dimām ibn Mulahhab al-Mahmī for a second favour before repaying the first, which would put her two favours ahead.'],
  // RE-AIMED BY THE NEW KINDS (TIES 3, the owner's order of 2026-12-21): hamlet-12's first pair is now dealt Long Acquaintance;
  // the same claim stands in the same town on its other alliance (was Tornikes Dalassenos and Glykeria Doukas)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-12)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the same town holds the claim on the merged tree, under new names
  ['r2r-village-3', 'The friendship is warm and public', 'Lidija daughter of Kaloyan and Lyuben Cvjetković are allies because each has reckoned what the other would cost as an enemy. The friendship is courteous, and it lasts only while that reckoning holds.'],
]);
/** KEEP: [town, a true line that must still print] */
const KEEP = /** @type {Array<[string, string]>} */ ([
  // RE-AIMED BY THE NEW KINDS (TIES 3): the lowest r2r-hamlet of 200 that prints the line now (was r2r-hamlet-42, Ai Li and Rong Liu)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-85)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the same town holds the claim on the merged tree, under new names
  ['r2r-hamlet-15', "Qultaq has asked Checheyigen of the Qonggirad for a vote against the lady's own interests."], // the voter is seated
  // RE-PICKED BY THE PREMISE (TIES 2, the chair's ruling of 06:13 UTC on 2026-12-21 under the owner's order of that day: the
  // tie roll's two forced tests lean, they no longer force): r2r-hamlet-26's tie is rolled another kind. r2r-hamlet-69 is the
  // lowest r2r-hamlet of 200 that prints the vote line (was r2r-hamlet-26, Anastasia Borisov and Egor Petrov). The claim is
  // the same: the pair holds one power in common, so the vote line stands.
  // RE-AIMED BY THE NEW KINDS (TIES 3): the lowest r2r-hamlet of 200 that prints each line now (was r2r-hamlet-69, Sempronia
  // Caesar and Cassia Severus; r2r-hamlet-5, Panteleimon Akropolites and Dionysios Chomatenos)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-147)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-158 on the ties lane)
  // RE-AIMED 2026-12-23 (a town one person rules draws no council's tie, `people/ties.js`): the lowest r2r-hamlet of 400 that prints it now, under an Elder Council (was r2r-hamlet-139, Yao Xue and Qi Yi)
  ['r2r-hamlet-8', 'Abū Nusayr Husayn and Amimah bint Yaqūb sit on opposite sides of most questions and vote together'], // one power in common
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-hamlet-52)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-hamlet-174 on the ties lane)
  ['r2r-hamlet-68', 'Indradevī of Raighatta voted against Vinayasvāminīdevī daughter of Chitraratha on a small matter last week.'], // one power in common
  // RE-AIMED 2026-12-22 by NAMES WIRE 4 (the owner's order, one people a town): the same town and the same line, was Haruto Zhao and Fujio Zhang
  ['r2r-hamlet-137', "Soqatai of the Ba'arin voted against Geikhatu of the Ja'uriyad on a small matter last week."], // one power in common
  // RE-PICKED BY THE PREMISE (the flip, 2026-11-23, CLOSE-5 F-SEAT, CLOSE-5's ruling: a PREMISE): r2r-town-14's mentor tie
  // draws its pool's #5 lit, so no trade line stands there; r2r-town-34 is the lowest r2r-town of 200 lit holding the case by
  // its own predicate (a mentor tie drawn at the trade line's index, #3 `sharedTrade`, on a pair whose trades are known and
  // shared: `npcData.js :: pairTradeKnown`, `pairSharesTrade`), never the line's words (was r2r-town-14, Hassan al-Basri and Badr ibn Khaldun)
  // RE-KEYED BY THE WRITTEN ORDER (PDF-CURE AR-24, 3079fdeecc): the same tie and the same trade line, written elder first
  // (Hildegard Goldstein, late forties, taught Norbert Meyer, mid-twenties; was "Norbert Meyer took Hildegard Goldstein …")
  // RE-PICKED BY THE PREMISE (TIES 2, the same ruling): r2r-town-34's tie is rolled another kind. r2r-town-2 is the lowest
  // r2r-town of 200 that prints the trade line, a mentor tie at the same index written elder first (Xenodoche Lekapenos, early
  // fifties, and Akakisa Argyros, mid-twenties; was r2r-town-34, Hildegard Goldstein and Norbert Meyer)
  // RE-AIMED BY THE GROWN HEADS (TIES 3, the chair's ruling (a) of 2026-12-21, change (iii)): the lowest of its family that holds the claim now (was r2r-town-2)
  // MEASURED ON THE WORDS BASE (the ties lane and the names lanes both moved this witness): the lowest of its family that holds the claim on the merged tree (was r2r-town-94 on the ties lane)
  ['r2r-town-65', 'Isidotos son of Eurybatos took Tito daughter of Artemidoros in as an apprentice and taught them the trade'], // the pair shares a trade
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

/** a pool line by its text @param {any} kind @param {'desc'|'tension'} part @param {string} text */
const lineOf = (kind, part, text) => kind[part].lines.find((/** @type {any} */ l) => typeof l === 'object' && String(l.line).includes(text));

describe('BAR3-PEOPLE · a vote from a seat, a trade taught shared, the tie\'s one state (P1, P5)', () => {
  for (const [seed, refused, instead] of ROWS) {
    it(`${seed}: not "${refused.slice(0, 48)}…"; what prints instead`, () => {
      expectAbsentWithAnchor(towns[seed], refused, instead, `${seed}: the refused claim; its twin in the same slot`);
      expect(towns[seed]).toContain(instead);
    });
  }
  for (const [seed, kept] of KEEP) {
    it(`KEEP ${seed}: "${kept.slice(0, 48)}…" still prints`, () => {
      expect(towns[seed]).toContain(kept);
    });
  }
  it('under a siege: the carts, the imports, the seasons and the coaches are refused by declaration (P1)', () => {
    const blur = STRESS_ECONOMIC_EFFECTS.econ_crim_blur;
    for (const [part, text] of /** @type {Array<['desc'|'tension', string]>} */ ([['desc', 'carts moving on roads'], ['desc', 'signs the import papers'], ['tension', 'The seasons keep being profitable']])) {
      expect(lineOf(blur, part, text)?.excludes, text).toContain('crisis: under_siege');
    }
    for (const text of ['Tells a band on the road which coaches carry money and when they leave', 'Changes tired horses for fresh ones and sells the good ones on, giving travellers the worst of the stable']) {
      expect(TITLE_LINE_DECLARATIONS.secret[text]?.excludes, text).toContain('crisis: under_siege');
    }
    // the coaching-inn keeper keeps one secret a siege admits
    expect(TITLE_LINE_DECLARATIONS.secret['Keeps a room for a guest who never signs the book and whose visitors come and go at night']).toBeUndefined();
  });
});
