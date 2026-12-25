/**
 * TAIL-POWERS-B-4 batch 8 (the chair's P31, 2026-11-15; each vetoable by the owner): the eight rows two cold reads met in this
 * seat's files, each measured by the record over every census town that prints it (cce57ff35), cured by a condition, a declared
 * twin or a rewording, text only, no draw moved:
 *  (1) claimStanding.js: the clergy "at the margins" where the faith stands at or above the seat, or at Significant (final roster);
 *  (2) titleSecretsPresentations.js: the potter's clay secret where no clay reaches the potter (84 of 85);
 *  (3) factionDynamics.js: the merchants' and craftsmen's vote where the conflicts hold the pair at HIGH;
 *  (4) factionStanding.js: "Three powers stand almost level" reads the count and the ladder's rung;
 *  (5) factionDynamics.js: the seat and the ordaining faith "prop each other up" beside a HIGH quarrel; "collects the taxes"
 *      under an occupation;
 *  (6) stressFactions.js: a thieves' guild "lobbying for compensation" in wartime.
 * RED AT THE BASE (cce57ff35): every refused pair; KEEP pairs green before and after.
 */
// RE-KEYED 2026-12-23 (RUN 16; the forge's figures set for the opening): the lowest seed of the same family that shows the row's own case: r2s-famine-town-1 -> 4 (no clay reaches the potter), r2s-occupied-town-2 -> 3, r2r-village-15 -> 26 (the faith at Strong), r2r-town-9 -> 20, r2s-politically_fractured-metropolis-4 -> 29, r2s-succession_void-metropolis-21 -> 12
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig as newBirth, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { expectAbsentWithAnchor } from '../helpers/anchoredNegatives.js';
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-town-48 -> r2r-town-428
// RE-PICKED 2026-12-22 (the grid of governments, the names by people, the crime road): the lowest seed of the same family that holds the row's own rule: r2r-village-43 -> r2r-village-48, r2s-wartime-town-3 -> r2s-wartime-town-28

/** BORN UNDER LAW 2 (the dial at 3, 2026-12-22): the towns named here were read under the law before the grid of governments. @param {any} c */
const birthConfig = (c) => ({ ...newBirth(c), _seatLawVersion: 2 });

const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };
/** the census's 720 shape @param {string} seed */
function born(seed) {
  const calm = seed.match(/^r2r-(\w+)-\d+$/);
  const forced = seed.match(/^r2s-(\w+)-(thorp|hamlet|village|town|city|metropolis)-\d+$/);
  const cfg = calm ? { ...DEFAULT_CONFIG, ...DIALS, settType: calm[1] }
    : { ...DEFAULT_CONFIG, ...DIALS, settType: forced?.[2], selectedStresses: [forced?.[1]], selectedStressesRandom: false };
  return generateSettlementPipeline(birthConfig(cfg), null, { seed, customContent: {} });
}
const CLERGY = 'The clergy stand at the margins of civic life';
const CLERGY_TWIN = 'The faith holds no office in the hall, but people respect it, and its word counts in politics here.';
const DIG = 'dug clay from land that belongs to someone else';
const POTS = 'Buys pots from another workshop and sells them as their own work';
const WAR_MERCH = 'Trade disruption and requisition are hurting the bottom line.';
/** [census town, the text that must NOT print in it, the text that prints instead] */
const ROWS = /** @type {Array<[string, string, string]>} */ ([
  // (1) the faith's own card: CARD_ROWS
  // (2) no clay reaches the potter
  ['r2s-famine-town-4', DIG, POTS],
  ['r2r-village-48', DIG, POTS],
  // (3) the conflicts hold the merchants and the craft guilds at HIGH
  // RE-PICKED 2026-12-25 (the owner's word: a conflict stems from people at odds, the higher ranked first; the pairs of powers that become a conflict are
  // chosen by their people's places): the two lowest r2r-towns of 600 whose conflicts hold the Merchants and the Artisans at HIGH are town-17 and
  // town-21 (were town-30, red before this, and town-428)
  ['r2r-town-17', 'The Merchants and the Artisans side together whenever trade is at stake', 'The Merchants and the Artisans fight over who keeps the profit of the trade, and they are at odds over the licensing of market stalls.'], // RE-PICKED 2026-12-22 (was town-29, by the powers' older names)
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit); THE SEAT LANE'S ROW (its FLIP-LIST's born fixtures): r2r-town-34's HIGH quarrel lit is the Guild Council's
  // with the Craft Guilds, not the merchants', so the pair votes together; the lowest r2r-town after town-29 whose conflicts hold
  // the merchants and the craft guilds at HIGH is town-30 (29 30 40 54 125 168 of 200 print "at odds over")
  // RE-PICKED (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal town-30's quarrels (the Merchants and the
  // Artisans now at moderate); the lowest r2r-town of 200 but town-29 whose conflicts hold the Merchants and the Artisans at HIGH is
  // town-48 (was town-30, "The Merchant Guilds and the Craft Guilds ... control of the market licensing process")
  // RE-PICKED 2026-12-25 (the chair's ruling on the gravity: enemies a step up, a tense tie a step down, nothing counted): town-21 holds the two at
  // moderate now; the lowest r2r-town of 600 after town-17 whose conflicts hold the Merchants and the Artisans at HIGH is town-127
  ['r2r-town-127', 'The Merchants and the Artisans side together whenever trade is at stake', 'The Merchants and the Artisans fight over who keeps the profit of the trade, and they are at odds over strangers trading without paying their dues'],
  // (4) not three level: a Significant power over Minor ones; or five level, said so
  ['r2r-city-7', 'Three powers stand almost level here', 'They are always at the table, but cannot set their own terms.'],
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-metropolis-39's roster lit holds three level, all Minor (16, 15,
  // 12), so its third card's "Three powers" line is true there; no r2r-metropolis of 0..599 and no r2r-city of 0..299 holds five
  // level lit, and of the r2s metropolises 0..11 of every crisis only r2s-politically_fractured-metropolis-3 does
  ['r2s-politically_fractured-metropolis-3', 'Three powers stand almost level here', 'Five powers stand almost level here, and no one leads'],
  // (5) a HIGH quarrel between the seat and the faith; an occupation
  // RE-PICKED (births (d) re-deal, 2026-12-21, the chair's ruling D): the births re-deal metropolis-15's quarrels (its HIGH quarrel
  // is now the seat's with the Merchants, not the faith); the lowest r2r-metropolis of 200 whose conflicts hold the seat and
  // Religion at HIGH beside their "ordained" row is metropolis-102 (was metropolis-15)
  ['r2r-metropolis-102', 'Each props up the other. Even so', 'long told people that'],
  ['r2s-occupied-town-3', 'holds the seat and collects the taxes', 'The Council of Notables holds the seat; Religion tells people'], // NAMES-1 (CN1): the article; RE-AIMED 2026-12-21 (the chair's ruling: "Religion" takes no article)
  // (6) the thieves' guild in wartime: its own card (CARD_ROWS)
]);
/** (1) and (6) [town, the card, the text its card must NOT carry, the text it carries instead] */
const CARD_ROWS = /** @type {Array<[string, string, string, string]>} */ ([
  // (1) the faith stands above the seat (17 to 14), level with it (24 to 24), or at Significant; a density rival far behind
  // the seat (The Holy Compact, 9 to 14) keeps the margins line, true of it (KEEP)
  ['r2s-politically_fractured-metropolis-1', 'Religion', CLERGY, CLERGY_TWIN],
  ['r2s-religious_conversion-town-1', 'Religion', CLERGY, CLERGY_TWIN],
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2r-village-12's faith lit sits below Significant and behind the seat; the lowest r2r-village whose faith card draws
  // the margins slot at Significant or above, or level with the seat, is village-15 (Significant, 19 to 81: 15 26 72 151 of 200)
  ['r2r-village-26', 'Religion', CLERGY, CLERGY_TWIN],
  ['r2s-wartime-town-28', "Thieves' Guild", WAR_MERCH, 'Shortage and requisition have pushed trade into the black market, where they take their cut.'],
  ['r2s-wartime-city-2', "Thieves' Guild", WAR_MERCH, 'Shortage and requisition have pushed trade into the black market, where they take their cut.'],
]);
/** KEEP: [town, a text that must still print]: a true sibling of each cured line */
const KEEP = /** @type {Array<[string, string]>} */ ([
  ['r2r-town-20', CLERGY], // a Minor faith far behind the seat (14 to 57)
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-politically_fractured-metropolis-1's religious cards lit draw no margins line; the lowest
  // r2s-politically_fractured-metropolis whose faith keeps it, far behind the seat, is metropolis-4 (Religious Authorities,
  // Suppressed, 9 to the seat's 10: 4 18 29 41 44 52 of 200)
  ['r2s-politically_fractured-metropolis-29', CLERGY], // Religion, Minor, 10 to the seat's 16
  // R1 TIES (2026-12-25): the two side together; neither sits in a council to vote in
  ['r2r-village-0', 'The Merchants and the Artisans side together whenever trade is at stake'], // no quarrel on the record // NAMES-1 (CN1): the article
  // RE-PICKED 2026-11-23 (THE FLIP, both birth laws lit): r2s-succession_void-metropolis-3's roster lit holds no three level; the lowest
  // r2s-succession_void-metropolis that does is metropolis-21 (17, 14, 14: three, all Minor; 21 26 71 82 114 128 of 200)
  // RE-PICKED 2026-12-25 (the people of a conflict, the ranks): was metropolis-12, where one of the three leads now; the lowest of its family
  ['r2s-succession_void-metropolis-3', 'Three powers stand almost level here'],
  ['r2r-village-7', 'holds the seat and collects the taxes; Religion tells people'], // no quarrel, no occupation // NAMES-1 (CN1): the article; RE-AIMED 2026-12-21 (the chair's ruling: "Religion" takes no article)
  ['r2s-wartime-town-3', WAR_MERCH], // the merchant powers of the same town
]);
/** @type {Record<string, string>} */
const pages = {};
/** @type {Record<string, Record<string, string>>} */
const cards = {};
beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const seed of new Set([...ROWS.map((r) => r[0]), ...KEEP.map((r) => r[0]), ...CARD_ROWS.map((r) => r[0])])) {
    const s = born(seed);
    cards[seed] = Object.fromEntries((s.powerStructure?.factions || []).map((/** @type {any} */ f) => [f.faction, String(f.desc || '')]));
    pages[seed] = JSON.stringify({ factions: s.powerStructure?.factions, rels: s.powerStructure?.factionRelationships, npcs: s.npcs });
  }
}, 600000);

describe('TAIL-POWERS-B-4 batch 8 (P31) · the powers lines read the roster, the conflicts and the land', () => {
  for (const [seed, refused, instead] of ROWS) {
    it(`${seed}: not "${refused.slice(0, 48)}…"; prints "${instead.slice(0, 40)}…"`, () => {
      expectAbsentWithAnchor(pages[seed], refused, instead, `${seed}: the cured line`);
    });
  }
  for (const [seed, card, refused, instead] of CARD_ROWS) {
    it(`${seed}: the ${card}'s card does not say "${refused.slice(0, 40)}…"; it says "${instead.slice(0, 40)}…"`, () => {
      expectAbsentWithAnchor(cards[seed][card], refused, instead, `${seed}: the ${card}'s card`);
    });
  }
  for (const [seed, kept] of KEEP) {
    it(`KEEP ${seed}: "${kept.slice(0, 48)}…" still prints`, () => {
      expect(pages[seed]).toContain(kept);
    });
  }
});
